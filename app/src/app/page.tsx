"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft, ArrowDownRight, ArrowLeftRight, ArrowUpRight, Bell,
  BookOpen, Check, CircleHelp, Download, History, Leaf,
  LogOut, Package, Plus, Search, Settings2, Trash2, Wheat, X,
} from "lucide-react";
import {
  DEFAULT_RECIPES, formatDate, formatQuantity, getRecipeCapacity, getStock, INITIAL_STATE,
  type Ingredient, type InventoryState, type Movement, type MovementType, type Recipe,
} from "@/lib/inventory";
import type { SharedState, VersionedSharedState } from "@/lib/shared-state";

type View = "overview" | "ingredients" | "recipes" | "history";
type Dialog = "movement" | "ingredient" | "edit" | "delete" | "recipe" | "newRecipe" | null;
type SyncStatus = "loading" | "synced" | "saving" | "error" | "conflict";
const storageKey = "bag-dapoorbakes-inventory-v3";
const previousStorageKey = "bag-dapoorbakes-inventory-v2";
const legacyStorageKey = "bag-dapoorbakes-inventory-v1";
const notificationStorageKey = "bag-dapoorbakes-notifications-v1";
const dailyTrayTargetStorageKey = "bag-dapoorbakes-daily-tray-target-v1";
const previousDemoOpeningBalances: Record<string, number> = { eggs: 24, sugar: 4.5, flour: 3.2, chocolate: 1.2, cocoa: 0.8, oil: 2, baking: 250 };

type InventoryNotification = { id: string; title: string; detail: string; createdAt: string; read: boolean };

function serializeSharedData(data: SharedState) {
  return JSON.stringify({ inventory: data.inventory, dailyTraysPerDay: data.dailyTraysPerDay });
}

function readSavedNotifications(): InventoryNotification[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(notificationStorageKey) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is InventoryNotification => !!item && typeof item.id === "string" && typeof item.title === "string" && typeof item.detail === "string" && typeof item.createdAt === "string" && Number.isFinite(Date.parse(item.createdAt)) && typeof item.read === "boolean").slice(0, 20);
  } catch { return []; }
}

function readSavedDailyTarget() {
  try {
    const savedTarget = Number(localStorage.getItem(dailyTrayTargetStorageKey));
    return Number.isFinite(savedTarget) && savedTarget > 0 ? String(savedTarget) : "1";
  } catch { return "1"; }
}

function readSavedState(): InventoryState {
  try {
    const current = localStorage.getItem(storageKey);
    const previous = localStorage.getItem(previousStorageKey);
    const value = current ?? previous ?? localStorage.getItem(legacyStorageKey);
    if (!value) return INITIAL_STATE;
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null || !Array.isArray((parsed as InventoryState).ingredients) || !Array.isArray((parsed as InventoryState).movements)) return INITIAL_STATE;
    const rawState = parsed as Partial<InventoryState> & { ingredients: Ingredient[]; movements: Movement[] };
    const validIngredients = rawState.ingredients.filter((item): item is Ingredient => !!item && typeof item.id === "string" && typeof item.name === "string" && typeof item.category === "string" && typeof item.unit === "string" && Number.isFinite(item.minimum) && item.minimum >= 0 && Number.isFinite(item.openingStock) && item.openingStock >= 0 && typeof item.color === "string").map((ingredient) => {
        const defaultRecipe = INITIAL_STATE.ingredients.find((item) => item.id === ingredient.id)?.recipePerTray;
        const recipePerTray = Object.hasOwn(ingredient, "recipePerTray") ? ingredient.recipePerTray : defaultRecipe;
        return { ...ingredient, recipePerTray: typeof recipePerTray === "number" && Number.isFinite(recipePerTray) && recipePerTray > 0 ? recipePerTray : null };
      });
    const hasSavedRecipes = Array.isArray(rawState.recipes);
    const ingredients = hasSavedRecipes ? validIngredients : [
      ...validIngredients,
      ...INITIAL_STATE.ingredients.filter((item) => ["margarine", "butter"].includes(item.id) && !validIngredients.some((saved) => saved.id === item.id)),
    ];
    const validRecipes = Array.isArray(rawState.recipes) ? rawState.recipes.filter((recipe): recipe is Recipe => !!recipe && typeof recipe.id === "string" && typeof recipe.name === "string" && typeof recipe.panSize === "string" && typeof recipe.quantities === "object" && recipe.quantities !== null).map((recipe) => ({
      ...recipe,
      quantities: Object.fromEntries(Object.entries(recipe.quantities).filter(([id, quantity]) => typeof id === "string" && Number.isFinite(quantity) && quantity > 0)),
    })) : [];
    const recipes = validRecipes.length ? validRecipes : DEFAULT_RECIPES.map((recipe, index) => {
      if (hasSavedRecipes || index !== 0) return recipe;
      const quantities = { ...recipe.quantities };
      for (const ingredient of ingredients) {
        if (typeof ingredient.recipePerTray === "number" && ingredient.recipePerTray > 0) quantities[ingredient.id] = ingredient.recipePerTray;
        else if (Object.hasOwn(ingredient, "recipePerTray") && ingredient.recipePerTray === null) delete quantities[ingredient.id];
      }
      return { ...recipe, quantities };
    });
    const savedState: InventoryState = {
      ingredients,
      movements: rawState.movements.filter((item): item is Movement => !!item && typeof item.id === "string" && typeof item.ingredientId === "string" && ["in", "out", "adjustment"].includes(item.type) && Number.isFinite(item.quantity) && typeof item.note === "string" && typeof item.createdAt === "string" && Number.isFinite(Date.parse(item.createdAt))),
      recipes,
      selectedRecipeId: typeof rawState.selectedRecipeId === "string" && recipes.some((recipe) => recipe.id === rawState.selectedRecipeId) ? rawState.selectedRecipeId : recipes[0].id,
    };
    if (current) return savedState;
    if (previous) return { ...savedState, ingredients: savedState.ingredients.map((ingredient) => Object.hasOwn(previousDemoOpeningBalances, ingredient.id) ? { ...ingredient, openingStock: previousDemoOpeningBalances[ingredient.id] } : ingredient) };
    const migratedMovements = savedState.movements.map((movement) => movement.type === "adjustment" ? { ...movement, quantity: -Math.abs(movement.quantity) } : movement);
    const migratedIngredients = savedState.ingredients.map((ingredient) => {
      const openingEntry = savedState.movements.find((movement) => movement.ingredientId === ingredient.id && movement.type === "in" && movement.note === "Saldo awal" && movement.quantity === ingredient.openingStock);
      return openingEntry ? { ...ingredient, openingStock: 0 } : ingredient;
    });
    return { ...savedState, ingredients: migratedIngredients, movements: migratedMovements };
  } catch { return INITIAL_STATE; }
}

type MovementInput = { ingredientId: string; type: MovementType; quantity: number; note: string };

type MovementLine = { id: string; ingredientId: string; quantity: string };

function BatchMovementDialog({ ingredients, stockFor, recipe, initialIngredientId, initialType, onClose, onSave }: {
  ingredients: Ingredient[]; stockFor: (ingredientId: string) => number; initialIngredientId?: string; initialType?: MovementType;
  recipe: Recipe;
  onClose: () => void; onSave: (movements: MovementInput[]) => string | null;
}) {
  const [type, setType] = useState<MovementType>(initialType ?? "in");
  const makeLine = (ingredientId = ingredients[0]?.id ?? ""): MovementLine => ({ id: crypto.randomUUID(), ingredientId, quantity: "" });
  const [rows, setRows] = useState<MovementLine[]>(() => ingredients.length ? [makeLine(initialIngredientId ?? ingredients[0]?.id)] : []);
  const [trays, setTrays] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const selectedIds = new Set(rows.map((row) => row.ingredientId));
  const addLine = () => {
    const nextIngredient = ingredients.find((item) => !selectedIds.has(item.id));
    if (nextIngredient) setRows((previous) => [...previous, makeLine(nextIngredient.id)]);
  };
  const fillRecipe = () => {
    const trayCount = Number(trays);
    if (!Number.isInteger(trayCount) || trayCount < 1) { setError("Masukkan jumlah loyang berupa bilangan bulat di atas nol."); return; }
    const recipeLines = Object.entries(recipe.quantities).filter(([, quantity]) => quantity > 0);
    const missing = recipeLines.map(([ingredientId]) => ingredientId).filter((ingredientId) => !ingredients.some((item) => item.id === ingredientId));
    if (missing.length) { setError("Lengkapi daftar bahan resep terlebih dahulu: " + missing.join(", ") + "."); return; }
    const recipeIngredients = recipeLines.flatMap(([ingredientId, quantity]) => ingredients.some((item) => item.id === ingredientId) ? [{ ingredientId, quantity }] : []);
    if (!recipeIngredients.length) { setError("Atur takaran resep terlebih dahulu."); return; }
    setRows(recipeIngredients.map(({ ingredientId, quantity }) => ({ id: crypto.randomUUID(), ingredientId, quantity: String(Number((quantity * trayCount).toFixed(3))) })));
    setNote("Produksi " + trayCount + " loyang " + recipe.name);
    setError("");
  };
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rows.length) { setError("Tambahkan bahan sebelum menyimpan catatan."); return; }
    if (new Set(rows.map((row) => row.ingredientId)).size !== rows.length) { setError("Pilih bahan yang berbeda pada setiap baris."); return; }
    if (!note.trim()) { setError("Isi catatan untuk perubahan ini."); return; }
    const movements: MovementInput[] = [];
    for (const row of rows) {
      const ingredient = ingredients.find((item) => item.id === row.ingredientId);
      const value = Number(row.quantity);
      if (!ingredient || row.quantity.trim() === "" || !Number.isFinite(value) || value < 0 || (type !== "adjustment" && value === 0)) {
        setError("Isi jumlah setiap bahan dengan benar."); return;
      }
      const delta = type === "adjustment" ? value - stockFor(row.ingredientId) : value;
      if (type === "adjustment" && delta === 0) { setError("Stok " + ingredient.name + " tidak berubah."); return; }
      if (type === "out" && value > stockFor(row.ingredientId)) { setError("Stok " + ingredient.name + " hanya " + formatQuantity(stockFor(row.ingredientId)) + " " + ingredient.unit + "."); return; }
      movements.push({ ingredientId: row.ingredientId, type, quantity: delta, note: note.trim() });
    }
    const result = onSave(movements);
    if (result) setError(result);
  };
  return <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form className="dialog batch-dialog" onSubmit={submit} aria-labelledby="movement-title">
      <div className="dialog-heading"><div><span className="kicker">RIWAYAT STOK</span><h2 id="movement-title">Catat stok sekaligus</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Tutup dialog"><X size={18} /></button></div>
      <p className="dialog-intro">Masukkan beberapa bahan dalam satu catatan. Stok tiap bahan akan diperbarui otomatis.</p>
      <div className="movement-tabs" role="group" aria-label="Pilih jenis perubahan stok">
        {(["in", "out", "adjustment"] as MovementType[]).map((item) => <button type="button" key={item} aria-pressed={type === item} className={type === item ? "chosen" : ""} onClick={() => { setType(item); setRows((previous) => previous.map((row) => ({ ...row, quantity: "" }))); setTrays(""); setNote(""); setError(""); }}>
          {item === "in" ? <ArrowDownLeft size={15} /> : item === "out" ? <ArrowUpRight size={15} /> : <Settings2 size={15} />}{item === "in" ? "Barang masuk" : item === "out" ? "Produksi" : "Penyesuaian"}
        </button>)}
      </div>
      {type === "out" && <div className="production-tools"><div className="field-grow"><label htmlFor="production-trays">Jumlah loyang</label><input id="production-trays" type="number" inputMode="numeric" min="1" step="1" value={trays} onChange={(event) => { setTrays(event.target.value); setError(""); }} placeholder="Contoh: 2" /></div><button className="button secondary" type="button" onClick={fillRecipe}>Isi dari resep</button><p>Resep terpilih: <strong>{recipe.name} · {recipe.panSize}</strong>. Periksa takaran sebelum menyimpan.</p></div>}
      {rows.map((row, index) => {
        const ingredient = ingredients.find((item) => item.id === row.ingredientId);
        return <div className="batch-line" key={row.id}>
          <div><label htmlFor={"movement-ingredient-" + row.id}>{index === 0 ? "Bahan" : "Bahan " + (index + 1)}</label><select id={"movement-ingredient-" + row.id} value={row.ingredientId} onChange={(event) => { setRows((previous) => previous.map((item) => item.id === row.id ? { ...item, ingredientId: event.target.value } : item)); setError(""); }} required>{ingredients.filter((item) => item.id === row.ingredientId || !rows.some((other) => other.id !== row.id && other.ingredientId === item.id)).map((item) => <option key={item.id} value={item.id}>{item.name} · stok {formatQuantity(stockFor(item.id))} {item.unit}</option>)}</select></div>
          <div><label htmlFor={"movement-quantity-" + row.id}>{type === "adjustment" ? "Stok hasil hitung" : "Jumlah"}</label><div className="batch-quantity"><input id={"movement-quantity-" + row.id} type="number" inputMode="decimal" min="0" step="any" value={row.quantity} onChange={(event) => { setRows((previous) => previous.map((item) => item.id === row.id ? { ...item, quantity: event.target.value } : item)); setError(""); }} placeholder={type === "adjustment" ? "Hasil hitung" : "Jumlah"} required /><span>{ingredient?.unit ?? "satuan"}</span></div></div>
          <button className="row-action delete-action batch-remove" type="button" aria-label={"Hapus baris bahan " + (index + 1)} onClick={() => { setRows((previous) => previous.filter((item) => item.id !== row.id)); setError(""); }} disabled={rows.length === 1}><Trash2 size={15} /></button>
        </div>;
      })}
      <button className="add-line-button" type="button" onClick={addLine} disabled={rows.length >= ingredients.length}><Plus size={14} />Tambah bahan lain</button>
      {type === "adjustment" && <p className="reconcile-note">Masukkan stok hasil hitung untuk setiap bahan. Aplikasi mencatat selisihnya otomatis.</p>}
      <label htmlFor="movement-note">Catatan untuk semua bahan</label><input id="movement-note" value={note} onChange={(event) => { setNote(event.target.value); setError(""); }} maxLength={120} placeholder={type === "in" ? "Contoh: belanja bahan mingguan" : type === "out" ? "Contoh: produksi pesanan" : "Contoh: hitung ulang stok"} required />
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button className="button secondary" type="button" onClick={onClose}>Batal</button><button className="button primary" type="submit">Simpan {rows.length} bahan <ArrowDownRight size={15} /></button></div>
    </form>
  </div>;
}

function IngredientDialog({ initial, onClose, onSave }: {
  initial?: Ingredient; onClose: () => void; onSave: (value: Omit<Ingredient, "id" | "openingStock"> & { openingStock?: number }, existingId?: string) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Bahan pokok");
  const [minimum, setMinimum] = useState(initial ? String(initial.minimum) : "");
  const [opening, setOpening] = useState("");
  const [error, setError] = useState("");
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !unit.trim() || !Number.isFinite(Number(minimum)) || Number(minimum) < 0 || (!initial && (!Number.isFinite(Number(opening)) || Number(opening) < 0))) {
      setError("Periksa kembali nama, satuan, stok awal, dan batas minimum."); return;
    }
    onSave({ name: name.trim(), unit: unit.trim(), category, minimum: Number(minimum), color: initial?.color ?? "#9b765d", ...(!initial ? { openingStock: Number(opening) } : {}) }, initial?.id);
  };
  return <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><form className="dialog" onSubmit={submit} aria-labelledby="ingredient-title">
    <div className="dialog-heading"><div><span className="kicker">STOK BAHAN</span><h2 id="ingredient-title">{initial ? "Ubah bahan" : "Tambah bahan"}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Tutup dialog"><X size={18} /></button></div>
    <p className="dialog-intro">Pakai satuan yang sama setiap kali mencatat bahan ini.</p>
    <label htmlFor="ingredient-name">Nama bahan</label><input autoFocus id="ingredient-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Keju parut" required />
    <div className="two-fields"><div><label htmlFor="ingredient-unit">Satuan</label><input id="ingredient-unit" value={unit} onChange={(event) => setUnit(event.target.value)} placeholder="kg, gram, butir" required /></div><div><label htmlFor="ingredient-category">Kelompok bahan</label><select id="ingredient-category" value={category} onChange={(event) => setCategory(event.target.value)}>{["Bahan pokok", "Bahan segar", "Bahan kering", "Bahan cair", "Bahan tambahan", "Lainnya"].map((item) => <option key={item}>{item}</option>)}</select></div></div>
    {initial ? <><label htmlFor="ingredient-minimum">Batas minimum stok <small>(satuan: {unit || "—"})</small></label><input id="ingredient-minimum" type="number" inputMode="decimal" min="0" step="any" value={minimum} onChange={(event) => setMinimum(event.target.value)} required /></> : <><label htmlFor="ingredient-opening">Stok awal hasil hitung</label><input id="ingredient-opening" type="number" inputMode="decimal" min="0" step="any" value={opening} onChange={(event) => setOpening(event.target.value)} placeholder="0" required /><label htmlFor="ingredient-minimum">Batas minimum stok <small>(satuan: {unit || "—"})</small></label><input id="ingredient-minimum" type="number" inputMode="decimal" min="0" step="any" value={minimum} onChange={(event) => setMinimum(event.target.value)} placeholder="0" required /></>}
    {error && <p className="form-error" role="alert">{error}</p>}<div className="dialog-actions"><button className="button secondary" type="button" onClick={onClose}>Batal</button><button className="button primary" type="submit">{initial ? "Simpan perubahan" : "Tambah bahan"}</button></div>
  </form></div>;
}

function RecipeDialog({ initial, ingredients, onClose, onSave }: {
  initial?: Recipe; ingredients: Ingredient[]; onClose: () => void; onSave: (recipe: Recipe) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [panSize, setPanSize] = useState(initial?.panSize ?? "20 × 20 cm");
  const [quantities, setQuantities] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(initial?.quantities ?? {}).map(([id, quantity]) => [id, String(quantity)])));
  const [error, setError] = useState("");
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entries: Record<string, number> = {};
    for (const ingredient of ingredients) {
      const value = quantities[ingredient.id]?.trim() ?? "";
      if (!value) continue;
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0) { setError("Takaran bahan harus berupa angka nol atau lebih."); return; }
      if (amount > 0) entries[ingredient.id] = amount;
    }
    if (!name.trim() || !panSize.trim() || Object.keys(entries).length === 0) { setError("Isi nama, ukuran loyang, dan setidaknya satu takaran bahan."); return; }
    onSave({ id: initial?.id ?? crypto.randomUUID(), name: name.trim(), panSize: panSize.trim(), quantities: entries });
  };
  return <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form className="dialog recipe-dialog" onSubmit={submit} aria-labelledby="recipe-title">
      <div className="dialog-heading"><div><span className="kicker">PILIHAN RESEP</span><h2 id="recipe-title">{initial ? "Atur takaran resep" : "Tambah pilihan resep"}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Tutup dialog"><X size={18} /></button></div>
      <p className="dialog-intro">Takaran per satu loyang. Pakai satuan yang sama seperti pada daftar bahan; angka ini mengatur perkiraan stok dan catatan produksi.</p>
      <label htmlFor="recipe-name">Nama resep</label><input autoFocus id="recipe-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Brownies kukus" required />
      <label htmlFor="recipe-pan-size">Ukuran loyang</label><input id="recipe-pan-size" value={panSize} onChange={(event) => setPanSize(event.target.value)} placeholder="20 × 20 cm" required />
      <div className="recipe-editor-heading"><strong>Takaran per loyang</strong><span>kosongkan jika tidak dipakai</span></div>
      <div className="recipe-editor-list">{ingredients.map((ingredient) => <label className="recipe-editor-line" key={ingredient.id} htmlFor={"recipe-" + ingredient.id}><span><strong>{ingredient.name}</strong><small>{ingredient.unit}</small></span><div><input id={"recipe-" + ingredient.id} type="number" inputMode="decimal" min="0" step="any" value={quantities[ingredient.id] ?? ""} onChange={(event) => { setQuantities((previous) => ({ ...previous, [ingredient.id]: event.target.value })); setError(""); }} placeholder="—" /><small>{ingredient.unit}</small></div></label>)}</div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions"><button className="button secondary" type="button" onClick={onClose}>Batal</button><button className="button primary" type="submit">{initial ? "Simpan resep" : "Tambah resep"}</button></div>
    </form>
  </div>;
}

function DeleteIngredientDialog({ ingredient, movementCount, onClose, onDelete }: {
  ingredient: Ingredient; movementCount: number; onClose: () => void; onDelete: () => void;
}) {
  return <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="dialog delete-dialog" role="alertdialog" aria-labelledby="delete-ingredient-title" aria-describedby="delete-ingredient-description">
      <div className="dialog-heading"><div><span className="kicker">HAPUS BAHAN</span><h2 id="delete-ingredient-title">Hapus {ingredient.name}?</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Tutup dialog"><X size={18} /></button></div>
      <p id="delete-ingredient-description" className="dialog-intro">{movementCount > 0 ? `Bahan ini memiliki ${movementCount} catatan riwayat stok. Bahan dan catatan terkait akan dihapus.` : "Bahan ini belum memiliki catatan riwayat stok."} Takaran bahan ini juga dihapus dari semua resep. Tindakan ini tidak dapat dibatalkan.</p>
      <div className="dialog-actions"><button className="button secondary" type="button" onClick={onClose}>Batal</button><button className="button danger" type="button" onClick={onDelete}><Trash2 size={15} />Hapus bahan</button></div>
    </section>
  </div>;
}

function movementLabel(type: MovementType) { return type === "in" ? "Stok masuk" : type === "out" ? "Stok keluar" : "Penyesuaian stok"; }

export default function Home() {
  const notificationRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<InventoryState>(INITIAL_STATE);
  const [ready, setReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [syncRetryKey, setSyncRetryKey] = useState(0);
  const [currentUser, setCurrentUser] = useState("owner");
  const [notifications, setNotifications] = useState<InventoryNotification[]>([]);
  const [notificationsReady, setNotificationsReady] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [view, setView] = useState<View>("overview");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [editing, setEditing] = useState<Ingredient | undefined>();
  const [editingRecipe, setEditingRecipe] = useState<Recipe | undefined>();
  const [movementType, setMovementType] = useState<MovementType>("in");
  const [dailyTraysPerDay, setDailyTraysPerDay] = useState("1");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("Semua kelompok");
  const [period, setPeriod] = useState("Semua waktu");
  const [toast, setToast] = useState("");
  const [today, setToday] = useState("");
  const revisionRef = useRef(0);
  const syncedSnapshotRef = useRef("");
  const stateRef = useRef(state);
  const dailyTargetRef = useRef(dailyTraysPerDay);
  const syncStatusRef = useRef<SyncStatus>("loading");
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const pollBusyRef = useRef(false);
  syncStatusRef.current = syncStatus;

  useEffect(() => {
    let active = true;
    const localDailyTarget = readSavedDailyTarget();
    setDailyTraysPerDay(localDailyTarget);
    setNotifications(readSavedNotifications());
    setNotificationsReady(true);
    setToday(new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()));

    const loadSharedState = async () => {
      try {
        const identityResponse = await fetch("/api/auth/session", { cache: "no-store" });
        if (identityResponse.ok) {
          const identity = await identityResponse.json() as { username?: unknown };
          if (typeof identity.username === "string") setCurrentUser(identity.username);
        }
        const response = await fetch("/api/inventory", { cache: "no-store" });
        if (!response.ok) throw new Error("Shared storage could not be loaded.");
        let remote = await response.json() as VersionedSharedState;
        if (!remote.data || remote.revision === 0) {
          const legacyData: SharedState = { inventory: readSavedState(), dailyTraysPerDay: localDailyTarget };
          const initialized = await fetch("/api/inventory", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expectedRevision: 0, data: legacyData }),
          });
          const result = await initialized.json() as VersionedSharedState;
          if (initialized.status === 409) remote = result;
          else if (!initialized.ok) throw new Error("Shared storage could not be initialized.");
          else remote = result;
        }
        if (!active) return;
        if (!remote.data || remote.revision < 1) throw new Error("Shared storage returned invalid data.");
        revisionRef.current = remote.revision;
        syncedSnapshotRef.current = serializeSharedData(remote.data);
        stateRef.current = remote.data.inventory;
        dailyTargetRef.current = remote.data.dailyTraysPerDay;
        setState(remote.data.inventory);
        setDailyTraysPerDay(remote.data.dailyTraysPerDay);
        setReady(true);
        setSyncStatus("synced");
      } catch {
        if (active) setSyncStatus("error");
      }
    };

    void loadSharedState();
    return () => { active = false; };
  }, []);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { dailyTargetRef.current = dailyTraysPerDay; }, [dailyTraysPerDay]);
  useEffect(() => {
    if (!ready) return;
    const data: SharedState = { inventory: state, dailyTraysPerDay };
    const serialized = serializeSharedData(data);
    if (serialized === syncedSnapshotRef.current || syncStatusRef.current === "conflict") return;

    const timer = window.setTimeout(() => {
      saveQueueRef.current = saveQueueRef.current.then(async () => {
        if (serialized === syncedSnapshotRef.current || syncStatusRef.current === "conflict") return;
        setSyncStatus("saving");
        try {
          const response = await fetch("/api/inventory", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expectedRevision: revisionRef.current, data }),
          });
          const result = await response.json() as VersionedSharedState;
          if (response.status === 409) {
            setSyncStatus("conflict");
            setToast("Data berubah di perangkat lain. Muat versi terbaru sebelum melanjutkan.");
            return;
          }
          if (!response.ok || !result.data) throw new Error("Shared storage could not save the update.");
          revisionRef.current = result.revision;
          syncedSnapshotRef.current = serialized;
          setSyncStatus("synced");
        } catch {
          setSyncStatus("error");
        }
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [state, dailyTraysPerDay, ready, syncRetryKey]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(async () => {
      if (syncStatusRef.current !== "synced" || pollBusyRef.current) return;
      const current = serializeSharedData({ inventory: stateRef.current, dailyTraysPerDay: dailyTargetRef.current });
      if (current !== syncedSnapshotRef.current) return;
      pollBusyRef.current = true;
      try {
        const response = await fetch("/api/inventory", { cache: "no-store" });
        if (!response.ok) throw new Error("Shared storage could not be refreshed.");
        const remote = await response.json() as VersionedSharedState;
        if (remote.data && remote.revision > revisionRef.current) {
          revisionRef.current = remote.revision;
          syncedSnapshotRef.current = serializeSharedData(remote.data);
          stateRef.current = remote.data.inventory;
          dailyTargetRef.current = remote.data.dailyTraysPerDay;
          setState(remote.data.inventory);
          setDailyTraysPerDay(remote.data.dailyTraysPerDay);
        }
      } catch {
        setSyncStatus("error");
      } finally {
        pollBusyRef.current = false;
      }
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [ready]);

  useEffect(() => { if (notificationsReady) { try { localStorage.setItem(notificationStorageKey, JSON.stringify(notifications)); } catch { setToast("Penyimpanan browser penuh. Pemberitahuan terbaru tidak dapat disimpan."); } } }, [notifications, notificationsReady]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 3000); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => {
    if (!notificationsOpen) return;
    const onPointerDown = (event: PointerEvent) => { if (!notificationRef.current?.contains(event.target as Node)) setNotificationsOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setNotificationsOpen(false); };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); window.removeEventListener("keydown", onKeyDown); };
  }, [notificationsOpen]);
  useEffect(() => { if (!dialog) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setDialog(null); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [dialog]);
  useEffect(() => { const onSlash = (event: KeyboardEvent) => { const target = event.target as HTMLElement; if (event.key === "/" && !dialog && !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) && !target.isContentEditable) { event.preventDefault(); document.querySelector<HTMLInputElement>(".search-control input")?.focus(); } }; window.addEventListener("keydown", onSlash); return () => window.removeEventListener("keydown", onSlash); }, [dialog]);

  const movements = useMemo(() => [...state.movements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [state.movements]);
  const stockRows = useMemo(() => state.ingredients.map((ingredient) => ({ ingredient, stock: getStock(ingredient, state.movements) })), [state.ingredients, state.movements]);
  const selectedRecipe = state.recipes.find((recipe) => recipe.id === state.selectedRecipeId) ?? state.recipes[0] ?? DEFAULT_RECIPES[0];
  const stockMap = new Map(stockRows.map(({ ingredient, stock }) => [ingredient.id, stock]));
  const recipeStatus = getRecipeCapacity(state.ingredients, stockMap, selectedRecipe);
  const lowStock = stockRows.filter(({ ingredient, stock }) => ingredient.minimum > 0 && stock <= ingredient.minimum).sort((left, right) => left.stock / left.ingredient.minimum - right.stock / right.ingredient.minimum);
  const recipeForecast = recipeStatus.rows;
  const availableTrays = recipeStatus.capacity;
  const limitingIngredient = availableTrays === null ? undefined : recipeForecast.find((row) => row.trays === availableTrays)?.ingredient;
  const dailyTarget = Number(dailyTraysPerDay);
  const estimatedDays = availableTrays === null || !Number.isFinite(dailyTarget) || dailyTarget <= 0 ? null : availableTrays / dailyTarget;
  const filteredIngredients = stockRows.filter(({ ingredient }) => ingredient.name.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")) && (group === "Semua kelompok" || ingredient.category === group));
  const filteredMovements = movements.filter((movement) => {
    const ingredient = state.ingredients.find((item) => item.id === movement.ingredientId);
    const matchesQuery = `${ingredient?.name ?? ""} ${movement.note} ${movementLabel(movement.type)}`.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id"));
    const cutoff = period === "7 hari terakhir" ? 7 : period === "30 hari terakhir" ? 30 : 0;
    const matchesPeriod = !cutoff || Date.now() - new Date(movement.createdAt).getTime() <= cutoff * 86_400_000;
    return matchesQuery && matchesPeriod;
  });
  const stockFor = (ingredientId: string) => { const ingredient = state.ingredients.find((item) => item.id === ingredientId); return ingredient ? getStock(ingredient, state.movements) : 0; };
  const notify = (message: string) => setToast(message);
  const addNotification = (title: string, detail: string) => setNotifications((previous) => [{ id: crypto.randomUUID(), title, detail, createdAt: new Date().toISOString(), read: false }, ...previous].slice(0, 20));
  const toggleNotifications = () => {
    const opening = !notificationsOpen;
    if (opening) setNotifications((previous) => previous.map((item) => ({ ...item, read: true })));
    setNotificationsOpen(opening);
  };
  const addMovements = (inputs: MovementInput[]): string | null => {
    const currentStocks = new Map<string, number>();
    stockRows.forEach(({ ingredient, stock }) => currentStocks.set(ingredient.id, stock));
    for (const input of inputs) {
      const current = currentStocks.get(input.ingredientId) ?? 0;
      if (input.type === "out" && input.quantity > current) {
        const ingredient = state.ingredients.find((item) => item.id === input.ingredientId);
        return "Stok " + (ingredient?.name ?? "bahan") + " tidak cukup untuk jumlah tersebut.";
      }
      if (input.type === "adjustment" && current + input.quantity < 0) return "Penyesuaian ini membuat stok menjadi negatif.";
      currentStocks.set(input.ingredientId, current + (input.type === "out" ? -input.quantity : input.quantity));
    }
    const createdAt = new Date().toISOString();
    const savedMovements: Movement[] = inputs.map((input) => ({ ...input, id: crypto.randomUUID(), createdAt }));
    setState((previous) => ({ ...previous, movements: [...savedMovements, ...previous.movements] }));
    const type = inputs[0]?.type;
    const note = inputs[0]?.note ?? "";
    const title = type === "adjustment" ? "Stok disesuaikan" : type === "out" ? "Produksi dicatat" : "Pembelian dicatat";
    addNotification(title, inputs.length + " bahan · " + note);
    setDialog(null); setEditing(undefined);
    notify(inputs.length + " bahan berhasil dicatat.");
    return null;
  };
  const saveIngredient = (input: Omit<Ingredient, "id" | "openingStock"> & { openingStock?: number }, existingId?: string) => {
    if (existingId) {
      setState((previous) => ({ ...previous, ingredients: previous.ingredients.map((item) => item.id === existingId ? { ...item, ...input } : item) }));
      addNotification("Bahan diperbarui", `${input.name} · batas minimum ${formatQuantity(input.minimum)} ${input.unit}`);
      notify("Perubahan bahan disimpan.");
    } else {
      const id = crypto.randomUUID(); const openingStock = input.openingStock ?? 0;
      setState((previous) => ({ ...previous, ingredients: [...previous.ingredients, { ...input, id, openingStock: 0 }], movements: openingStock > 0 ? [{ id: crypto.randomUUID(), ingredientId: id, type: "in", quantity: openingStock, note: "Stok awal", createdAt: new Date().toISOString() }, ...previous.movements] : previous.movements }));
      addNotification("Bahan ditambahkan", `${input.name}${openingStock > 0 ? ` · stok awal ${formatQuantity(openingStock)} ${input.unit}` : ""}`);
      notify("Bahan ditambahkan.");
    }
    setDialog(null); setEditing(undefined);
  };
  const removeIngredient = (ingredient: Ingredient) => {
    const removedMovements = state.movements.filter((movement) => movement.ingredientId === ingredient.id).length;
    setState((previous) => ({
      ...previous,
      ingredients: previous.ingredients.filter((item) => item.id !== ingredient.id),
      movements: previous.movements.filter((movement) => movement.ingredientId !== ingredient.id),
      recipes: previous.recipes.map((recipe) => { const quantities = { ...recipe.quantities }; delete quantities[ingredient.id]; return { ...recipe, quantities }; }),
    }));
    addNotification("Bahan dihapus", `${ingredient.name} · ${removedMovements} catatan stok terkait dihapus`);
    setDialog(null); setEditing(undefined); notify("Bahan dan catatan riwayat terkait dihapus.");
  };
  const exportCsv = () => {
    const safeCell = (value: string) => `"${(/^[=+@\-]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;
    const lines = [["Waktu", "Bahan", "Jenis perubahan", "Jumlah", "Satuan", "Catatan"], ...filteredMovements.map((movement) => {
      const ingredient = state.ingredients.find((item) => item.id === movement.ingredientId);
      const sign = movement.type === "in" ? "+" : movement.type === "out" ? "−" : movement.quantity > 0 ? "+" : "−";
      return [formatDate(movement.createdAt), ingredient?.name ?? "Bahan tidak ditemukan", movementLabel(movement.type), `${sign}${formatQuantity(Math.abs(movement.quantity))}`, ingredient?.unit ?? "", movement.note];
    })];
    const blob = new Blob(["\ufeff", lines.map((line) => line.map(safeCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "riwayat-stok-daporbakes.csv"; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); notify("Riwayat stok diunduh.");
  };
  const changeView = (next: View) => {
    setView(next);
    setQuery("");
  };
  const openEdit = (ingredient: Ingredient) => { setEditing(ingredient); setDialog("edit"); };
  const startMovement = (ingredient?: Ingredient, initialType: MovementType = "in") => { setEditing(ingredient); setMovementType(initialType); setDialog("movement"); };
  const openRecipeEditor = () => { setEditingRecipe(selectedRecipe); setDialog("recipe"); };
  const openNewRecipe = () => { setEditingRecipe(undefined); setDialog("newRecipe"); };
  const saveRecipe = (recipe: Recipe) => {
    setState((previous) => ({ ...previous, recipes: previous.recipes.some((item) => item.id === recipe.id) ? previous.recipes.map((item) => item.id === recipe.id ? recipe : item) : [...previous.recipes, recipe], selectedRecipeId: recipe.id }));
    setDialog(null); setEditingRecipe(undefined); notify("Pilihan resep disimpan dan dipakai untuk perkiraan stok.");
  };

  const refreshSharedData = async () => {
    setSyncStatus("loading");
    try {
      const response = await fetch("/api/inventory", { cache: "no-store" });
      if (!response.ok) throw new Error("Shared storage could not be refreshed.");
      const remote = await response.json() as VersionedSharedState;
      if (!remote.data || remote.revision < 1) throw new Error("Shared storage returned invalid data.");
      revisionRef.current = remote.revision;
      syncedSnapshotRef.current = serializeSharedData(remote.data);
      stateRef.current = remote.data.inventory;
      dailyTargetRef.current = remote.data.dailyTraysPerDay;
      setState(remote.data.inventory);
      setDailyTraysPerDay(remote.data.dailyTraysPerDay);
      setSyncStatus("synced");
      setToast("Data terbaru dari cloud dimuat.");
    } catch {
      setSyncStatus("error");
    }
  };

  if (!ready) {
    const unavailable = syncStatus === "error";
    return <main className="sync-gate"><section className="sync-gate-card"><span className="sync-gate-mark"><Wheat size={22} /></span><p className="kicker">DAPORBAKES · STOK BAHAN</p><h1>{unavailable ? "Data bersama belum dapat dibuka." : "Memuat data stok bersama…"}</h1><p>{unavailable ? "Periksa koneksi, lalu coba lagi. Data stok tetap tersimpan di penyimpanan cloud." : "Mengambil stok, resep, dan riwayat terbaru dari cloud."}</p>{unavailable && <button className="button primary" type="button" onClick={() => window.location.reload()}>Coba lagi</button>}</section></main>;
  }

  return <div className="workspace">
    <aside className="rail">
      <a className="wordmark" href="#overview" onClick={() => changeView("overview")}><span className="wordmark-icon"><Wheat size={20} /></span><span><strong>Dapor<span>bakes</span></strong><small>BUKU STOK</small></span></a>
      <div className="rail-section">USAHA</div><div className="bakery-switch"><span className="bakery-monogram">D</span><span><strong>Daporbakes</strong><small>Stok bahan dapur</small></span></div>
      <div className="rail-section nav-label">PERSEDIAAN</div><nav className="rail-nav" aria-label="Navigasi stok">
        <button className={view === "overview" ? "rail-link active" : "rail-link"} onClick={() => changeView("overview")}><span className="rail-symbol">⌂</span>Dashboard</button>
        <button className={view === "ingredients" ? "rail-link active" : "rail-link"} onClick={() => changeView("ingredients")}><Package size={17} />Daftar bahan<span className="rail-count">{state.ingredients.length}</span></button>
        <button className={view === "recipes" ? "rail-link active" : "rail-link"} onClick={() => changeView("recipes")}><BookOpen size={17} />Resep<span className="rail-count">{state.recipes.length}</span></button>
        <button className={view === "history" ? "rail-link active" : "rail-link"} onClick={() => changeView("history")}><History size={17} />Riwayat stok</button>
      </nav>
      <div className="rail-bottom"><div className="stock-note"><span className="note-stamp"><Leaf size={14} /></span><p>Catat pembelian, pemakaian, dan hasil hitung fisik agar stok tetap akurat.</p><button onClick={() => changeView("ingredients")}>Periksa daftar bahan <span>↗</span></button></div><div className="account"><span className="account-avatar">{currentUser.slice(0, 1).toUpperCase()}</span><span><strong>{currentUser}</strong><small className="account-role">Owner</small></span><button aria-label="Tentang pengguna yang masuk" onClick={() => notify("Pengguna yang masuk: " + currentUser + " · Owner.")}><CircleHelp size={16} /></button></div></div>
    </aside>
    <main className="main-column">
      <header className="masthead"><div className="crumb">Dapur <span>/</span> <strong>{view === "overview" ? "Dashboard" : view === "ingredients" ? "Daftar bahan" : view === "recipes" ? "Resep" : "Riwayat stok"}</strong></div><div className="masthead-right"><span className="today" suppressHydrationWarning>{today}</span><div ref={notificationRef} className="notification-area"><button className={`reminder ${lowStock.length || notifications.some((item) => !item.read) ? "has-alert" : ""}`} aria-label={`Pemberitahuan${notifications.some((item) => !item.read) ? `, ${notifications.filter((item) => !item.read).length} belum dibaca` : ""}`} aria-expanded={notificationsOpen} aria-controls="notification-panel" onClick={toggleNotifications}><Bell size={17} />{notifications.some((item) => !item.read) ? <span className="notification-count">{notifications.filter((item) => !item.read).length > 9 ? "9+" : notifications.filter((item) => !item.read).length}</span> : lowStock.length > 0 && <i />}</button>{notificationsOpen && <section id="notification-panel" className="notification-panel" aria-label="Pemberitahuan"><div className="notification-heading"><div><strong>Pemberitahuan</strong><small>Perubahan pada daftar stok</small></div><button aria-label="Tutup pemberitahuan" onClick={() => setNotificationsOpen(false)}><X size={15} /></button></div>{lowStock.length > 0 && <button className="notification-low-stock" onClick={() => { setNotificationsOpen(false); changeView("ingredients"); setGroup("Semua kelompok"); }}><Bell size={15} /><span><strong>{lowStock.length} bahan perlu dicek</strong><small>{lowStock.map(({ ingredient }) => ingredient.name).join(", ")}</small></span><ArrowDownRight size={14} /></button>}{notifications.length > 0 ? <div className="notification-list">{notifications.map((item) => <article className={`notification-item ${item.read ? "" : "unread"}`} key={item.id}><span className="notification-check"><Check size={13} /></span><div><strong>{item.title}</strong><p>{item.detail}</p><time suppressHydrationWarning>{ready ? formatDate(item.createdAt) : ""}</time></div></article>)}</div> : lowStock.length === 0 ? <div className="notification-empty"><Bell size={19} /><strong>Belum ada pemberitahuan</strong><span>Perubahan stok atau bahan akan muncul di sini.</span></div> : <p className="notification-caption">Aktivitas terbaru akan muncul di sini.</p>}</section>}</div><span className="head-rule" /><span className={`sync-status sync-${syncStatus}`} role="status"><i />{syncStatus === "synced" ? "Tersinkron ke cloud" : syncStatus === "saving" || syncStatus === "loading" ? "Menyimpan perubahan…" : syncStatus === "conflict" ? "Data berubah di perangkat lain" : "Sinkronisasi terhenti"}{syncStatus === "error" && <button type="button" onClick={() => setSyncRetryKey((value) => value + 1)}>Coba lagi</button>}{syncStatus === "conflict" && <button type="button" onClick={refreshSharedData}>Muat terbaru</button>}</span><span className="head-rule" /><form className="logout-form" action="/api/auth/logout" method="post"><button className="logout-button" type="submit" aria-label="Keluar" title="Keluar"><LogOut size={16} /></button></form></div></header>
      <div className="page">
        <section className="page-title"><div><span className="kicker"><span className="kicker-line" />STOK DAPUR <span>·</span> <span suppressHydrationWarning>{today ? today.toLocaleUpperCase("id-ID") : ""}</span></span><h1>{view === "overview" ? "Dashboard" : view === "ingredients" ? "Daftar bahan" : view === "recipes" ? "Resep" : "Riwayat stok"}</h1><p>{view === "overview" ? "Ringkasan visual kondisi persediaan dan kapasitas produksi." : view === "ingredients" ? "Kelola bahan dan catat perubahan stok sekaligus." : view === "recipes" ? "Pilih resep, atur takaran per loyang, dan rencanakan produksi." : "Lihat bahan masuk, pemakaian, dan penyesuaian stok."}</p></div><div className="title-actions">{view === "ingredients" ? <><button className="button secondary" onClick={() => startMovement()}><Plus size={16} />Catat stok sekaligus</button><button className="button primary" onClick={() => setDialog("ingredient")}><Plus size={16} />Tambah bahan</button></> : view === "recipes" ? <button className="button primary" onClick={openNewRecipe}><Plus size={16} />Tambah resep</button> : view === "history" ? <><button className="button secondary" onClick={exportCsv}><Download size={15} />Unduh CSV</button><button className="button primary" onClick={() => startMovement()}><Plus size={16} />Catat stok sekaligus</button></> : null}</div></section>

        {view === "overview" && <>
          <section className="summary-strip dashboard-summary" aria-label="Ringkasan visual stok"><div><span className="summary-label">BAHAN PERLU DIBELI</span><strong className={lowStock.length ? "warm-number" : ""}>{String(lowStock.length).padStart(2, "0")} <small>bahan</small></strong><span className="summary-caption">stok menyentuh batas minimum</span></div><div className="summary-divider" /><div><span className="summary-label">KAPASITAS RESEP</span><strong>{availableTrays === null ? "—" : formatQuantity(availableTrays)} <small>loyang</small></strong><span className="summary-caption">{recipeStatus.missing.length ? "bahan resep belum lengkap" : limitingIngredient ? "dibatasi " + limitingIngredient.name : selectedRecipe.name}</span></div><div className="summary-divider" /><div><span className="summary-label">PERKIRAAN HARI</span><strong>{estimatedDays === null ? "—" : new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(estimatedDays)} <small>hari</small></strong><span className="summary-caption">{selectedRecipe.name}</span></div></section>
          <div className="dashboard-grid">
            <section className="purchase-panel stock-infographic-panel panel"><div className="purchase-heading"><div><span className="kicker">INFOGRAFIS PERSEDIAAN</span><h2>Bahan di batas minimum</h2></div><span className={lowStock.length ? "purchase-count needs-buy" : "purchase-count"}>{lowStock.length}</span></div>
              {lowStock.length ? lowStock.map(({ ingredient, stock }) => {
                const recipeQuantity = selectedRecipe.quantities[ingredient.id] ?? 0;
                const trays = recipeQuantity > 0 ? Math.max(0, Math.floor(stock / recipeQuantity + 1e-9)) : null;
                const short = Math.max(0, ingredient.minimum - stock);
                const scale = Math.max(ingredient.minimum, stock, 0.000001);
                return <article className="stock-infographic-row" key={ingredient.id}><div className="stock-infographic-top"><span className="stock-infographic-name"><i className="ingredient-swatch" style={{ backgroundColor: ingredient.color }} /><strong>{ingredient.name}</strong></span><span><strong>{formatQuantity(stock)} {ingredient.unit}</strong><small>stok sekarang</small></span><span><strong>{short > 0 ? formatQuantity(short) + " " + ingredient.unit : "—"}</strong><small>{short > 0 ? "perlu dibeli" : "batas minimum"}</small></span><span><strong>{trays === null ? "—" : formatQuantity(trays)}</strong><small>{trays === null ? "tidak di resep" : "loyang dari bahan ini"}</small></span></div><div className="stock-bar" role="img" aria-label={`${ingredient.name}: stok ${formatQuantity(stock)} ${ingredient.unit}, batas minimum ${formatQuantity(ingredient.minimum)} ${ingredient.unit}`}><i style={{ width: `${Math.max(0, Math.min(100, stock / scale * 100))}%` }} /><span style={{ left: `${Math.max(0, Math.min(100, ingredient.minimum / scale * 100))}%` }} /></div><div className="stock-infographic-foot"><span>0</span><span>Batas minimum {formatQuantity(ingredient.minimum)} {ingredient.unit}</span></div></article>;
              }) : <div className="purchase-empty"><Check size={20} /><strong>Semua bahan di atas batas minimum</strong><span>Belum ada peringatan stok untuk ditindaklanjuti.</span></div>}
            </section>
            <section className="capacity-panel panel dashboard-capacity-panel"><div><span className="kicker">INFOGRAFIS PRODUKSI</span><h2>{selectedRecipe.name}</h2><small className="recipe-pan-size">Loyang {selectedRecipe.panSize}</small></div><div className="capacity-total">{availableTrays === null ? "—" : formatQuantity(availableTrays)}<small>loyang</small></div><p>{recipeStatus.missing.length ? "Bahan resep belum ada di daftar: " + recipeStatus.missing.join(", ") + "." : limitingIngredient ? "Kapasitas saat ini dibatasi oleh " + limitingIngredient.name + "." : "Kapasitas mengikuti stok bahan resep."}</p><div className="capacity-breakdown"><span className="breakdown-heading">Kapasitas per bahan</span>{recipeForecast.slice().sort((a, b) => a.trays - b.trays).slice(0, 5).map(({ ingredient, trays }) => { const ceiling = Math.max(...recipeForecast.map((row) => row.trays), 1); return <div className="capacity-breakdown-row" key={ingredient.id}><span>{ingredient.name}</span><div className="capacity-breakdown-track"><i className={trays === availableTrays ? "track-limit" : ""} style={{ width: `${Math.max(trays > 0 ? 4 : 0, trays / ceiling * 100)}%` }} /></div><strong>{formatQuantity(trays)}</strong></div>; })}{recipeForecast.length === 0 && <small className="recipe-caption">Takaran resep belum tersedia.</small>}</div><small className="recipe-caption">Stok diperkirakan cukup sekitar {estimatedDays === null ? "—" : new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(estimatedDays)} hari pada target {dailyTraysPerDay} loyang/hari.</small></section>
          </div>
        </>}

        {view === "recipes" && <div className="recipes-layout">
          <section className="recipe-manager panel"><div className="purchase-heading"><div><span className="kicker">PILIHAN RESEP</span><h2>Resep aktif</h2></div><span className="purchase-count">{state.recipes.length}</span></div><div className="recipe-manager-body"><label htmlFor="recipe-picker">Pilih resep</label><select id="recipe-picker" value={selectedRecipe.id} onChange={(event) => setState((previous) => ({ ...previous, selectedRecipeId: event.target.value }))}>{state.recipes.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.name} · {recipe.panSize}</option>)}</select><div className="recipe-choice-actions"><button type="button" onClick={openRecipeEditor}><Settings2 size={13} />Atur takaran</button></div><div className="recipe-ingredients-heading"><strong>Takaran per loyang</strong><span>{selectedRecipe.panSize}</span></div><div className="recipe-ingredients-list">{Object.entries(selectedRecipe.quantities).map(([ingredientId, quantity]) => { const ingredient = state.ingredients.find((item) => item.id === ingredientId); return <div className="recipe-ingredient-row" key={ingredientId}><span>{ingredient?.name ?? ingredientId}</span><strong>{formatQuantity(quantity)} <small>{ingredient?.unit ?? "satuan"}</small></strong></div>; })}{Object.keys(selectedRecipe.quantities).length === 0 && <div className="empty-ledger"><BookOpen size={20} /><strong>Belum ada takaran</strong><span>Atur resep untuk menambahkan bahan per loyang.</span></div>}</div><small className="recipe-caption">Ubah satuan dan jumlah di Atur takaran. Perkiraan stok mengikuti bahan yang tercatat dalam resep ini.</small></div></section>
          <section className="capacity-panel panel recipe-capacity-panel"><div><span className="kicker">RENCANA PRODUKSI</span><h2>Stok bisa untuk</h2></div><div className="capacity-total">{availableTrays === null ? "—" : formatQuantity(availableTrays)}<small>loyang</small></div><p>{recipeStatus.missing.length ? "Bahan resep belum ada di daftar: " + recipeStatus.missing.join(", ") + "." : limitingIngredient ? "Jumlah dibatasi oleh " + limitingIngredient.name + "." : "Tambahkan takaran resep untuk mulai menghitung."}</p><div className="capacity-days"><div><span className="days-label">PERKIRAAN WAKTU</span><strong>{estimatedDays === null ? "—" : new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(estimatedDays)}<small>hari</small></strong></div><label htmlFor="daily-tray-target">Target loyang per hari<input id="daily-tray-target" type="number" inputMode="decimal" min="0.1" step="0.1" value={dailyTraysPerDay} onChange={(event) => setDailyTraysPerDay(event.target.value)} /></label></div><div className="capacity-actions"><button className="button primary" onClick={() => startMovement(undefined, "out")}><ArrowUpRight size={14} />Catat produksi</button></div><small className="recipe-caption">Perkiraan kapasitas memakai stok saat ini dan takaran per loyang pada {selectedRecipe.name}.</small></section>
        </div>}

        {view === "ingredients" && <section className="ledger panel">
          <div className="ledger-heading"><div><span className="kicker">STOK BAHAN</span><h2>Semua bahan<span className="count-mark">{String(stockRows.length).padStart(2, "0")}</span></h2></div><div className="ledger-tools"><label className="search-control"><Search size={15} /><input aria-label="Cari nama bahan" placeholder="Cari nama bahan" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label><select className="group-select" aria-label="Pilih kelompok bahan" value={group} onChange={(event) => setGroup(event.target.value)}><option>Semua kelompok</option>{[...new Set(state.ingredients.map((item) => item.category))].map((item) => <option key={item}>{item}</option>)}</select></div></div>
          <div className="ledger-columns"><span>BAHAN</span><span>STOK SAAT INI</span><span>BATAS MINIMUM</span><span>STATUS</span><span /></div>
          {filteredIngredients.map(({ ingredient, stock }) => { const isLow = stock <= ingredient.minimum; const pct = ingredient.minimum > 0 ? Math.min(100, stock / (ingredient.minimum * 2.5) * 100) : 100; return <article className="ingredient-row" key={ingredient.id}><div className="ingredient-cell"><span className="ingredient-swatch" style={{ backgroundColor: ingredient.color }} /><span><strong>{ingredient.name}</strong><small>{ingredient.category}</small></span></div><div className="amount-cell"><strong>{formatQuantity(stock)}</strong><small>{ingredient.unit}</small><span className="amount-track"><i className={isLow ? "track-low" : ""} style={{ width: `${Math.max(4, pct)}%` }} /></span></div><div className="limit-cell"><strong>{formatQuantity(ingredient.minimum)}</strong><small>{ingredient.unit}</small></div><div><span className={`condition ${isLow ? "condition-low" : "condition-ok"}`}><i />{isLow ? "Perlu dicek" : "Cukup"}</span></div><div className="row-actions"><button className="row-action" title={`Ubah ${ingredient.name}`} aria-label={`Ubah ${ingredient.name}`} onClick={() => openEdit(ingredient)}><Settings2 size={15} /></button><button className="row-action add-action" title={`Catat ${ingredient.name}`} aria-label={`Catat perubahan stok ${ingredient.name}`} onClick={() => startMovement(ingredient)}><Plus size={16} /></button><button className="row-action delete-action" title={`Hapus ${ingredient.name}`} aria-label={`Hapus ${ingredient.name}`} onClick={() => { setEditing(ingredient); setDialog("delete"); }}><Trash2 size={15} /></button></div></article>; })}
          {filteredIngredients.length === 0 && <div className="empty-ledger"><Package size={22} /><strong>{query ? "Bahan tidak ditemukan" : "Belum ada bahan"}</strong><span>{query ? "Coba kata kunci lain atau pilih kelompok berbeda." : "Tambahkan bahan untuk mulai mencatat stok."}</span>{view === "ingredients" && !query && <button className="button secondary" onClick={() => setDialog("ingredient")}><Plus size={14} />Tambah bahan</button>}</div>}
          <div className="ledger-foot"><span>Stok dihitung dari stok awal dan setiap perubahan yang dicatat.</span></div>
        </section>}

        {view === "ingredients" && <section className="recent panel"><div className="recent-heading"><div><span className="kicker">BARU DICATAT</span><h2>Perubahan terbaru</h2></div><button onClick={() => changeView("history")}>Lihat riwayat <ArrowDownRight size={14} /></button></div>{movements.slice(0, 5).map((movement) => { const ingredient = state.ingredients.find((item) => item.id === movement.ingredientId); const positive = movement.type === "in" || (movement.type === "adjustment" && movement.quantity >= 0); const prefix = movement.type === "out" ? "−" : movement.quantity >= 0 ? "+" : "−"; return <div className="recent-row" key={movement.id}><span className={`recent-glyph ${positive ? "glyph-in" : "glyph-out"}`}>{movement.type === "adjustment" ? <ArrowLeftRight size={15} /> : positive ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}</span><span className="recent-description"><strong>{ingredient?.name ?? "Bahan tidak ditemukan"}</strong><small>{movement.note} · {movementLabel(movement.type)}</small></span><span className={`recent-quantity ${positive ? "qty-in" : "qty-out"}`}>{prefix}{formatQuantity(Math.abs(movement.quantity))} <small>{ingredient?.unit}</small></span><time suppressHydrationWarning>{ready ? formatDate(movement.createdAt) : ""}</time></div>; })}{movements.length === 0 && <div className="empty-ledger"><History size={21} /><strong>Belum ada perubahan stok</strong><span>Perubahan yang dicatat akan muncul di sini.</span></div>}</section>}

        {view === "history" && <section className="history-book panel"><div className="ledger-heading"><div><span className="kicker">RIWAYAT STOK</span><h2>Semua perubahan <span className="count-mark">{String(filteredMovements.length).padStart(2, "0")}</span></h2></div><div className="ledger-tools"><label className="search-control"><Search size={15} /><input aria-label="Cari riwayat stok" placeholder="Cari bahan atau catatan" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label><select className="group-select period-select" aria-label="Pilih rentang waktu" value={period} onChange={(event) => setPeriod(event.target.value)}><option>Semua waktu</option><option>7 hari terakhir</option><option>30 hari terakhir</option></select></div></div><div className="history-columns"><span>BAHAN &amp; CATATAN</span><span>JENIS PERUBAHAN</span><span>WAKTU</span><span>JUMLAH</span></div>{filteredMovements.map((movement) => { const ingredient = state.ingredients.find((item) => item.id === movement.ingredientId); const incoming = movement.type === "in" || (movement.type === "adjustment" && movement.quantity > 0); const deltaSign = movement.type === "out" ? "−" : movement.quantity >= 0 ? "+" : "−"; return <div className="history-row" key={movement.id}><div className="history-name"><span className={`recent-glyph ${incoming ? "glyph-in" : "glyph-out"}`}>{movement.type === "adjustment" ? <ArrowLeftRight size={15} /> : incoming ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}</span><span><strong>{ingredient?.name ?? "Bahan tidak ditemukan"}</strong><small>{movement.note}</small></span></div><span className="history-kind"><i className={incoming ? "kind-in" : "kind-out"} />{movementLabel(movement.type)}</span><time suppressHydrationWarning>{ready ? formatDate(movement.createdAt) : ""}</time><strong className={incoming ? "qty-in" : "qty-out"}>{deltaSign}{formatQuantity(Math.abs(movement.quantity))} <small>{ingredient?.unit}</small></strong></div>; })}{filteredMovements.length === 0 && <div className="empty-ledger"><Search size={22} /><strong>Tidak ada perubahan yang cocok</strong><span>Coba kata kunci atau rentang waktu lain.</span></div>}<div className="ledger-foot"><span>Menampilkan {filteredMovements.length} perubahan{period !== "Semua waktu" ? ` · ${period}` : ""}.</span><button onClick={exportCsv}><Download size={14} />Unduh CSV</button></div></section>}

        <footer className="page-end"><span>Daporbakes <i>·</i> Catatan stok bahan</span><span>Versi 1.0 · Sinkronisasi cloud</span></footer>
      </div>
      <nav className="mobile-nav" aria-label="Navigasi stok">
        <button className={view === "overview" ? "active" : ""} aria-current={view === "overview" ? "page" : undefined} onClick={() => changeView("overview")}><Wheat size={17} /><span>Dashboard</span></button>
        <button className={view === "ingredients" ? "active" : ""} aria-current={view === "ingredients" ? "page" : undefined} onClick={() => changeView("ingredients")}><Package size={17} /><span>Daftar bahan</span></button>
        <button className={view === "recipes" ? "active" : ""} aria-current={view === "recipes" ? "page" : undefined} onClick={() => changeView("recipes")}><BookOpen size={17} /><span>Resep</span></button>
        <button className={view === "history" ? "active" : ""} aria-current={view === "history" ? "page" : undefined} onClick={() => changeView("history")}><History size={17} /><span>Riwayat stok</span></button>
      </nav>
    </main>
    {dialog === "movement" && <BatchMovementDialog key={editing?.id ?? "movement"} initialIngredientId={editing?.id} initialType={movementType} ingredients={state.ingredients} stockFor={stockFor} recipe={selectedRecipe} onClose={() => { setDialog(null); setEditing(undefined); }} onSave={addMovements} />}
    {dialog === "delete" && editing && <DeleteIngredientDialog ingredient={editing} movementCount={state.movements.filter((movement) => movement.ingredientId === editing.id).length} onClose={() => { setDialog(null); setEditing(undefined); }} onDelete={() => removeIngredient(editing)} />}
    {(dialog === "ingredient" || dialog === "edit") && <IngredientDialog initial={dialog === "edit" ? editing : undefined} onClose={() => { setDialog(null); setEditing(undefined); }} onSave={saveIngredient} />}
    {(dialog === "recipe" || dialog === "newRecipe") && <RecipeDialog key={dialog + (editingRecipe?.id ?? "new")} initial={dialog === "recipe" ? editingRecipe : undefined} ingredients={state.ingredients} onClose={() => { setDialog(null); setEditingRecipe(undefined); }} onSave={saveRecipe} />}
    {toast && <div className="toast" role="status"><Check size={16} />{toast}<button aria-label="Tutup pemberitahuan" onClick={() => setToast("")}><X size={14} /></button></div>}
  </div>;
}

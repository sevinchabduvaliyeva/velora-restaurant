
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import * as QRCode from "qrcode";
import { db } from "../firebase";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  QrCode,
  X,
  Save,
  Download,
  Armchair,
} from "lucide-react";

type RestaurantTable = {
  id: string;
  number: number;
  name: string;
  active: boolean;
};

const emptyForm = {
  number: "",
  name: "",
  active: true,
};

export default function TableManagement() {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "tables"),
      (snapshot) => {
        const loaded: RestaurantTable[] = snapshot.docs
          .map((item) => ({
            id: item.id,
            number: Number(item.data().number) || 0,
            name: item.data().name || "",
            active: item.data().active ?? true,
          }))
          .sort((a, b) => a.number - b.number);

        setTables(loaded);
        setLoading(false);
      },
      (error) => {
        console.error("Stollarni yuklash xatosi:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const generateQRCodes = async () => {
      const generated: Record<string, string> = {};

      for (const table of tables) {
        try {
          const url = `${window.location.origin}/menu?table=${encodeURIComponent(
            String(table.number)
          )}`;

          generated[table.id] = await QRCode.toDataURL(url, {
            width: 300,
            margin: 2,
            errorCorrectionLevel: "H",
            color: {
              dark: "#111111",
              light: "#ffffff",
            },
          });
        } catch (error) {
          console.error("QR yaratish xatosi:", error);
        }
      }

      if (!cancelled) {
        setQrImages(generated);
      }
    };

    generateQRCodes();

    return () => {
      cancelled = true;
    };
  }, [tables]);

  const openAddForm = () => {
    setEditingId(null);

    const nextNumber =
      tables.length > 0
        ? Math.max(...tables.map((table) => table.number)) + 1
        : 1;

    setForm({
      number: String(nextNumber),
      name: "",
      active: true,
    });

    setShowForm(true);
  };

  const openEditForm = (table: RestaurantTable) => {
    setEditingId(table.id);
    setForm({
      number: String(table.number),
      name: table.name,
      active: table.active,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const number = Number(form.number);
    const name = form.name.trim();

    if (!Number.isInteger(number) || number < 1 || !name) {
      alert("Stol raqami va nomini to‘g‘ri kiriting.");
      return;
    }

    const duplicate = tables.some(
      (table) => table.number === number && table.id !== editingId
    );

    if (duplicate) {
      alert("Bu raqamdagi stol allaqachon mavjud.");
      return;
    }

    setSaving(true);

    try {
      const tableData = {
        number,
        name,
        active: form.active,
      };

      if (editingId) {
        await updateDoc(doc(db, "tables", editingId), tableData);
      } else {
        await addDoc(collection(db, "tables"), tableData);
      }

      closeForm();
    } catch (error) {
      console.error(error);
      alert("Stolni saqlashda xatolik yuz berdi.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (table: RestaurantTable) => {
    const confirmed = window.confirm(
      `${table.name} stolini o‘chirishni xohlaysizmi?`
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "tables", table.id));
    } catch (error) {
      console.error(error);
      alert("Stolni o‘chirishda xatolik yuz berdi.");
    }
  };

  const toggleActive = async (table: RestaurantTable) => {
    try {
      await updateDoc(doc(db, "tables", table.id), {
        active: !table.active,
      });
    } catch (error) {
      console.error(error);
      alert("Stol holatini o‘zgartirib bo‘lmadi.");
    }
  };

  const filteredTables = tables.filter(
    (table) =>
      table.name.toLowerCase().includes(search.toLowerCase()) ||
      String(table.number).includes(search)
  );

  return (
    <div className="table-management">
      <div className="table-management-heading">
        <div>
          <h2>Stollar va QR kodlar</h2>
          <p>Restoran stollari va ularning QR-kodlarini boshqaring</p>
        </div>

        <button
          type="button"
          className="table-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Stol qo‘shish
        </button>
      </div>

      <div className="table-management-toolbar">
        <div className="table-management-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Stol qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>{tables.length} ta stol</span>
      </div>

      <div className="table-management-summary">
        <div>
          <span>Jami stollar</span>
          <strong>{tables.length}</strong>
        </div>

        <div>
          <span>Faol stollar</span>
          <strong>{tables.filter((table) => table.active).length}</strong>
        </div>

        <div>
          <span>Nofaol stollar</span>
          <strong>{tables.filter((table) => !table.active).length}</strong>
        </div>
      </div>

      {loading ? (
        <div className="table-management-empty">
          Stollar yuklanmoqda...
        </div>
      ) : filteredTables.length === 0 ? (
        <div className="table-management-empty">
          <Armchair size={32} />
          <strong>Stollar topilmadi</strong>
          <p>Yangi stol qo‘shish tugmasidan foydalaning.</p>
        </div>
      ) : (
        <div className="table-management-grid">
          {filteredTables.map((table) => (
            <article className="table-management-card" key={table.id}>
              <div className="table-card-top">
                <div className="table-card-icon">
                  <Armchair size={23} />
                </div>

                <span
                  className={
                    table.active
                      ? "table-status active"
                      : "table-status inactive"
                  }
                >
                  {table.active ? "Faol" : "Nofaol"}
                </span>
              </div>

              <div className="table-card-info">
                <span>STOL {table.number}</span>
                <h3>{table.name}</h3>
              </div>

              <div className="table-qr-container">
                {qrImages[table.id] ? (
                  <img
                    src={qrImages[table.id]}
                    alt={`${table.name} QR kodi`}
                  />
                ) : (
                  <QrCode size={100} />
                )}
                <span>QR KOD</span>
              </div>

              <div className="table-card-actions">
                <button
                  type="button"
                  className="table-download-button"
                  disabled={!qrImages[table.id]}
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = qrImages[table.id];
                    link.download = `VELORA-stol-${table.number}-QR.png`;
                    link.click();
                  }}
                >
                  <Download size={16} />
                  Yuklab olish
                </button>

                <div className="table-card-secondary-actions">
                  <button
                    type="button"
                    title="Tahrirlash"
                    onClick={() => openEditForm(table)}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title={table.active ? "Nofaol qilish" : "Faol qilish"}
                    onClick={() => toggleActive(table)}
                  >
                    {table.active ? "O‘chirish" : "Faollashtirish"}
                  </button>

                  <button
                    type="button"
                    title="Stolni o‘chirish"
                    onClick={() => handleDelete(table)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div className="table-form-overlay">
          <form className="table-dish-form" onSubmit={handleSave}>
            <div className="table-form-heading">
              <div>
                <span>VELORA RESTORAN</span>
                <h2>{editingId ? "Stolni tahrirlash" : "Yangi stol"}</h2>
              </div>

              <button
                type="button"
                className="table-form-close"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            <label>
              Stol raqami *
              <input
                type="number"
                min="1"
                step="1"
                value={form.number}
                onChange={(e) =>
                  setForm({ ...form, number: e.target.value })
                }
                placeholder="1"
                required
              />
            </label>

            <label>
              Stol nomi *
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Masalan: Deraza yonidagi stol"
                required
              />
            </label>

            <label className="table-form-checkbox">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm({ ...form, active: e.target.checked })
                }
              />
              Stol faol
            </label>

            <div className="table-form-buttons">
              <button
                type="button"
                className="table-form-cancel"
                onClick={closeForm}
              >
                Bekor qilish
              </button>

              <button
                type="submit"
                className="table-form-save"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

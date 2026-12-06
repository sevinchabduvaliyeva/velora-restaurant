
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Tags,
  X,
  Save,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  image: string;
  order: number;
};

const emptyForm = {
  name: "",
  image: "",
  order: "1",
};

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const loaded: Category[] = snapshot.docs
          .map((item) => ({
            id: item.id,
            name: item.data().name || "",
            image: item.data().image || "",
            order: Number(item.data().order) || 999,
          }))
          .filter((item) => item.name)
          .sort((a, b) => a.order - b.order);

        setCategories(loaded);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error(err);
        setError("Kategoriyalarni yuklashda xatolik yuz berdi.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      order: String(categories.length + 1),
    });
    setShowForm(true);
  };

  const openEditForm = (category: Category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      image: category.image,
      order: String(category.order),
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

    const name = form.name.trim();
    const order = Number(form.order);

    if (!name || !Number.isInteger(order) || order < 1) {
      alert("Kategoriya nomi va tartib raqamini to‘g‘ri kiriting.");
      return;
    }

    setSaving(true);

    try {
      const categoryData = {
        name,
        image: form.image.trim(),
        order,
      };

      if (editingId) {
        await updateDoc(doc(db, "categories", editingId), categoryData);
      } else {
        await addDoc(collection(db, "categories"), categoryData);
      }

      closeForm();
    } catch (err) {
      console.error(err);
      alert("Kategoriyani saqlashda xatolik yuz berdi.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const dishesQuery = query(
      collection(db, "dishes"),
      where("categoryId", "==", category.id)
    );

    try {
      const relatedDishes = await getDocs(dishesQuery);

      if (!relatedDishes.empty) {
        alert(
          "Bu kategoriyada taomlar mavjud. Avval taomlarni boshqa kategoriyaga o‘tkazing."
        );
        return;
      }

      const confirmed = window.confirm(
        `"${category.name}" kategoriyasini o‘chirishni xohlaysizmi?`
      );

      if (!confirmed) return;

      await deleteDoc(doc(db, "categories", category.id));
    } catch (err) {
      console.error(err);
      alert("Kategoriyani o‘chirishda xatolik yuz berdi.");
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="category-management">
      <div className="category-management-heading">
        <div>
          <h2>Kategoriyalar boshqaruvi</h2>
          <p>Menyu bo‘limlarini boshqaring</p>
        </div>

        <button
          type="button"
          className="category-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Kategoriya qo‘shish
        </button>
      </div>

      <div className="category-management-toolbar">
        <div className="category-management-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Kategoriya qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>{categories.length} ta kategoriya</span>
      </div>

      {loading ? (
        <div className="category-management-empty">
          Kategoriyalar yuklanmoqda...
        </div>
      ) : error ? (
        <div className="category-management-empty">{error}</div>
      ) : filteredCategories.length === 0 ? (
        <div className="category-management-empty">
          <Tags size={30} />
          <strong>Kategoriyalar topilmadi</strong>
          <p>Yangi kategoriya qo‘shish tugmasidan foydalaning.</p>
        </div>
      ) : (
        <div className="category-management-grid">
          {filteredCategories.map((category) => (
            <article className="category-management-card" key={category.id}>
              <div className="category-management-image">
                {category.image ? (
                  <img src={category.image} alt={category.name} />
                ) : (
                  <Tags size={28} />
                )}
                <span className="category-order">
                  {category.order}
                </span>
              </div>

              <div className="category-management-info">
                <h3>{category.name}</h3>

                <div className="category-management-actions">
                  <button
                    type="button"
                    title="Tahrirlash"
                    onClick={() => openEditForm(category)}
                  >
                    <Pencil size={17} />
                    Tahrirlash
                  </button>

                  <button
                    type="button"
                    title="O‘chirish"
                    onClick={() => handleDelete(category)}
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
        <div className="category-form-overlay">
          <form className="category-dish-form" onSubmit={handleSave}>
            <div className="category-form-heading">
              <div>
                <span>VELORA MENYU</span>
                <h2>
                  {editingId ? "Kategoriyani tahrirlash" : "Yangi kategoriya"}
                </h2>
              </div>

              <button
                type="button"
                className="category-form-close"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            <label>
              Kategoriya nomi *
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Masalan: Milliy taomlar"
                required
              />
            </label>

            <label>
              Kategoriya rasmi havolasi
              <input
                type="url"
                value={form.image}
                onChange={(e) =>
                  setForm({ ...form, image: e.target.value })
                }
                placeholder="https://..."
              />
            </label>

            <label>
              Tartib raqami *
              <input
                type="number"
                min="1"
                step="1"
                value={form.order}
                onChange={(e) =>
                  setForm({ ...form, order: e.target.value })
                }
                required
              />
            </label>

            <div className="category-form-buttons">
              <button
                type="button"
                className="category-form-cancel"
                onClick={closeForm}
              >
                Bekor qilish
              </button>

              <button
                type="submit"
                className="category-form-save"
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

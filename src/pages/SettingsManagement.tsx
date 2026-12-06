
import { useEffect, useState, type FormEvent } from "react";
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { Save, Store, Phone, MapPin, Clock } from "lucide-react";

type RestaurantSettings = {
  name: string;
  description: string;
  phone: string;
  address: string;
  instagram: string;
  openingTime: string;
  closingTime: string;
  currency: string;
};

const defaultSettings: RestaurantSettings = {
  name: "VELORA",
  description: "Zamonaviy restoran va mazali taomlar.",
  phone: "",
  address: "",
  instagram: "",
  openingTime: "09:00",
  closingTime: "23:00",
  currency: "UZS",
};

export default function SettingsManagement() {
  const [settings, setSettings] =
    useState<RestaurantSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "restaurant"),
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings({
            ...defaultSettings,
            ...snapshot.data(),
          } as RestaurantSettings);
        }

        setLoading(false);
      },
      (error) => {
        console.error("Sozlamalarni yuklash xatosi:", error);
        setMessage("Sozlamalarni yuklashda xatolik yuz berdi.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleChange = (
    field: keyof RestaurantSettings,
    value: string
  ) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      await setDoc(
        doc(db, "settings", "restaurant"),
        {
          ...settings,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setMessage("Sozlamalar muvaffaqiyatli saqlandi.");
    } catch (error) {
      console.error("Sozlamalarni saqlash xatosi:", error);
      setMessage("Saqlashda xatolik yuz berdi. Qayta urinib ko‘ring.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-loading">
        Sozlamalar yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="settings-management">
      <div className="settings-heading">
        <div>
          <span>RESTORAN BOSHQARUVI</span>
          <h2>Sozlamalar</h2>
          <p>Restoran haqidagi ma’lumotlarni boshqaring.</p>
        </div>
      </div>

      <form className="settings-form" onSubmit={handleSave}>
        <div className="settings-section">
          <div className="settings-section-heading">
            <Store size={21} />
            <div>
              <h3>Restoran ma’lumotlari</h3>
              <p>Restoran nomi va qisqacha tavsifi</p>
            </div>
          </div>

          <div className="settings-fields">
            <label>
              Restoran nomi
              <input
                type="text"
                value={settings.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
              />
            </label>

            <label>
              Restoran haqida
              <textarea
                value={settings.description}
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
                rows={3}
              />
            </label>
          </div>
        </div>

       <div className="settings-section">
  <div className="settings-section-heading">
    <Phone size={21} />
    <div>
      <h3>Aloqa ma’lumotlari</h3>
      <p>Telefon raqami, Instagram va restoran manzili</p>
    </div>
  </div>

  <div className="settings-fields settings-contact-fields">
    <label className="settings-contact-card">
      Telefon raqami
      <input
        type="tel"
        placeholder="+998 90 123 45 67"
        value={settings.phone}
        onChange={(e) => handleChange("phone", e.target.value)}
      />
    </label>

    <label className="settings-contact-card">
      Instagram akkaunti havolasi
      <input
        type="url"
        placeholder="https://www.instagram.com/username/"
        value={settings.instagram}
        onChange={(e) => handleChange("instagram", e.target.value)}
      />
    </label>

    <label className="settings-contact-card settings-address-card">
      Restoran manzili
      <div className="settings-input-icon">
        <MapPin size={18} />
        <input
          type="text"
          placeholder="Restoran manzilini kiriting"
          value={settings.address}
          onChange={(e) => handleChange("address", e.target.value)}
        />
      </div>
    </label>
  </div>
</div>

<div className="settings-section">
  <div className="settings-section-heading">
    <Clock size={21} />
    <div>
      <h3>Ish vaqti</h3>
      
      <p>Restoranning ochilish va yopilish vaqti</p>
    </div>
    
  </div>

  <div className="settings-fields settings-time-fields">
    <label>
      Ochilish vaqti
      <input
        type="time"
        value={settings.openingTime}
        onChange={(e) => handleChange("openingTime", e.target.value)}
      />
    </label>

    <label>
      Yopilish vaqti
      <input
        type="time"
        value={settings.closingTime}
        onChange={(e) => handleChange("closingTime", e.target.value)}
      />
    </label>
  </div>
</div>
        <div className="settings-section">
          <div className="settings-section-heading">
            <Store size={21} />
            <div>
              <h3>To‘lov ma’lumotlari</h3>
              <p>Menyuda ishlatiladigan valyuta</p>
            </div>
          </div>

          <div className="settings-fields">
            <label>
              Valyuta
              <select
                value={settings.currency}
                onChange={(e) => handleChange("currency", e.target.value)}
              >
                <option value="UZS">So‘m (UZS)</option>
                <option value="USD">AQSH dollari (USD)</option>
                <option value="EUR">Yevro (EUR)</option>
              </select>
            </label>
          </div>
        </div>

        {message && (
          <div className="settings-message" role="status">
            {message}
          </div>
        )}

        <div className="settings-save-area">
          <button
            type="submit"
            className="settings-save-button"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Saqlanmoqda..." : "Sozlamalarni saqlash"}
          </button>
        </div>
      </form>
    </div>
  );
}
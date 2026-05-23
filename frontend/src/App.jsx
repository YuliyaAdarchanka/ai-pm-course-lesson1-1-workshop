import React, { useMemo, useState } from 'react';

const CLASSES = [
  {
    id: 'hiphop',
    label: 'Хип-Хоп',
    time: '12:00 – 13:00',
    image:
      'https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'contemp',
    label: 'Контемп',
    time: '13:00 – 14:00',
    image:
      'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'heels',
    label: 'Хилз',
    time: '14:00 – 15:00',
    image:
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80'
  }
];

const PRICING = [
  { count: 1, label: '1 мастер-класс', price: 120 },
  { count: 2, label: '2 мастер-класса', price: 220 },
  { count: 3, label: '3 мастер-класса', price: 300 }
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Header() {
  return (
    <header className="header">
      <h1 className="logo">YELLOW</h1>
      <div className="logo-sub">DANCE STUDIO</div>
      <p className="subtitle">Запись на мастер-классы 29.05</p>
    </header>
  );
}

function ClassesGallery() {
  return (
    <section className="section">
      <div className="classes-grid">
        {CLASSES.map((c) => (
          <div key={c.id} className="class-card">
            <img src={c.image} alt={c.label} />
            <div className="class-card-label">{c.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Schedule() {
  return (
    <section className="section">
      <h2 className="section-title">Расписание</h2>
      <ul className="list">
        {CLASSES.map((c) => (
          <li key={c.id}>
            <span className="list-key">{c.label}</span>
            <span className="list-value">{c.time}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Pricing() {
  return (
    <section className="section">
      <h2 className="section-title">Стоимость</h2>
      <ul className="list">
        {PRICING.map((p) => (
          <li key={p.count}>
            <span className="list-key">{p.label}</span>
            <span className="list-value">{p.price} zł</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const initialForm = {
  firstName: '',
  lastName: '',
  classesCount: '',
  selectedClasses: [],
  phone: '',
  email: ''
};

function validate(form) {
  const errors = {};
  if (!form.firstName.trim()) errors.firstName = 'Введите имя';
  if (!form.lastName.trim()) errors.lastName = 'Введите фамилию';
  if (!form.classesCount) errors.classesCount = 'Выберите количество классов';
  if (form.classesCount) {
    const need = Number(form.classesCount);
    if (form.selectedClasses.length !== need) {
      errors.selectedClasses = `Выберите ровно ${need} класс(ов)`;
    }
  }
  if (!form.phone.trim()) {
    errors.phone = 'Введите телефон';
  } else if (form.phone.replace(/\D/g, '').length < 6) {
    errors.phone = 'Некорректный телефон';
  }
  if (!form.email.trim()) {
    errors.email = 'Введите email';
  } else if (!EMAIL_RE.test(form.email.trim())) {
    errors.email = 'Некорректный email';
  }
  return errors;
}

function ApplicationForm({ onSuccess }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const classesCountNum = useMemo(
    () => (form.classesCount ? Number(form.classesCount) : 0),
    [form.classesCount]
  );

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError(null);
  };

  const handleClassesCountChange = (e) => {
    const value = e.target.value;
    const preselected = value === '3' ? CLASSES.map((c) => c.id) : [];
    setForm((prev) => ({ ...prev, classesCount: value, selectedClasses: preselected }));
    setErrors((prev) => ({ ...prev, classesCount: undefined, selectedClasses: undefined }));
    setServerError(null);
  };

  const toggleClass = (classId) => {
    setForm((prev) => {
      const already = prev.selectedClasses.includes(classId);
      if (already) {
        return { ...prev, selectedClasses: prev.selectedClasses.filter((c) => c !== classId) };
      }
      if (prev.selectedClasses.length >= classesCountNum) {
        return prev;
      }
      return { ...prev, selectedClasses: [...prev.selectedClasses, classId] };
    });
    setErrors((prev) => ({ ...prev, selectedClasses: undefined }));
    setServerError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          classesCount: classesCountNum,
          selectedClasses: form.selectedClasses,
          phone: form.phone.trim(),
          email: form.email.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.error || 'Не удалось отправить заявку');
        return;
      }
      onSuccess();
    } catch (err) {
      setServerError('Ошибка соединения с сервером');
    } finally {
      setSubmitting(false);
    }
  };

  const isCountChosen = classesCountNum > 0;
  const remaining = classesCountNum - form.selectedClasses.length;

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span className="field-label">Имя</span>
        <input
          type="text"
          className={`field-input ${errors.firstName ? 'has-error' : ''}`}
          value={form.firstName}
          onChange={(e) => setField('firstName', e.target.value)}
        />
        {errors.firstName && <div className="field-error">{errors.firstName}</div>}
      </label>

      <label className="field">
        <span className="field-label">Фамилия</span>
        <input
          type="text"
          className={`field-input ${errors.lastName ? 'has-error' : ''}`}
          value={form.lastName}
          onChange={(e) => setField('lastName', e.target.value)}
        />
        {errors.lastName && <div className="field-error">{errors.lastName}</div>}
      </label>

      <label className="field">
        <span className="field-label">На сколько классов идёте</span>
        <select
          className={`field-select ${!form.classesCount ? 'is-placeholder' : ''} ${errors.classesCount ? 'has-error' : ''}`}
          value={form.classesCount}
          onChange={handleClassesCountChange}
        >
          <option value="">— выберите —</option>
          <option value="1">1 класс — 120 zł</option>
          <option value="2">2 класса — 220 zł</option>
          <option value="3">3 класса — 300 zł</option>
        </select>
        {errors.classesCount && <div className="field-error">{errors.classesCount}</div>}
      </label>

      {isCountChosen && (
        <div className="field">
          <span className="field-label">
            Выберите классы ({form.selectedClasses.length}/{classesCountNum})
          </span>
          <div className={`checkbox-group ${errors.selectedClasses ? 'has-error' : ''}`}>
            {CLASSES.map((c) => {
              const checked = form.selectedClasses.includes(c.id);
              const disabled = !checked && form.selectedClasses.length >= classesCountNum;
              return (
                <label
                  key={c.id}
                  className={`checkbox-item ${disabled ? 'disabled' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => toggleClass(c.id)}
                  />
                  <span>
                    {c.label} <span style={{ color: 'var(--text-muted)' }}>· {c.time}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {remaining > 0 && !errors.selectedClasses && (
            <div className="checkbox-hint">
              Осталось выбрать: {remaining}
            </div>
          )}
          {errors.selectedClasses && (
            <div className="field-error">{errors.selectedClasses}</div>
          )}
        </div>
      )}

      <label className="field">
        <span className="field-label">Контактный телефон</span>
        <input
          type="tel"
          className={`field-input ${errors.phone ? 'has-error' : ''}`}
          value={form.phone}
          onChange={(e) => setField('phone', e.target.value)}
          placeholder="+48 ..."
        />
        {errors.phone && <div className="field-error">{errors.phone}</div>}
      </label>

      <label className="field">
        <span className="field-label">Контактный email</span>
        <input
          type="email"
          className={`field-input ${errors.email ? 'has-error' : ''}`}
          value={form.email}
          onChange={(e) => setField('email', e.target.value)}
        />
        {errors.email && <div className="field-error">{errors.email}</div>}
      </label>

      <div className="form-note">
        После отправки заявки менеджер свяжется с вами для оформления оплаты.
      </div>

      <button type="submit" className="submit-btn" disabled={submitting}>
        {submitting ? 'Отправка...' : 'Отправить'}
      </button>

      {serverError && <div className="server-error">{serverError}</div>}
    </form>
  );
}

function ThankYou() {
  return (
    <section className="thank-you">
      <h2 className="thank-you-title">Спасибо за заявку!</h2>
      <p className="thank-you-text">
        Мы получили вашу запись. Скоро с вами свяжется менеджер для оформления оплаты.
        До встречи в студии Yellow!
      </p>
    </section>
  );
}

export default function App() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="app">
      <Header />
      {submitted ? (
        <ThankYou />
      ) : (
        <>
          <ClassesGallery />
          <Schedule />
          <Pricing />
          <section className="section">
            <h2 className="section-title">Заполните форму</h2>
            <ApplicationForm onSuccess={() => setSubmitted(true)} />
          </section>
        </>
      )}
    </div>
  );
}

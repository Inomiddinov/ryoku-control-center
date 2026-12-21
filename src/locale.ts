import type { Preferences } from "./api";

type Language = Preferences["lang"];
type Translations = Record<Exclude<Language, "English">, string>;

// English source strings double as message IDs. The compiler checks both translations.
const messages = {
  "Close navigation": {
    "O‘zbekcha": "Menyuni yopish",
    Русский: "Закрыть меню",
  },
  Workspace: { "O‘zbekcha": "Ish maydoni", Русский: "Рабочая среда" },
  System: { "O‘zbekcha": "Tizim", Русский: "Система" },
  Personal: { "O‘zbekcha": "Shaxsiy", Русский: "Личное" },
  "Desktop session": {
    "O‘zbekcha": "Ish stoli seansi",
    Русский: "Сеанс рабочего стола",
  },
  "Browser preview": {
    "O‘zbekcha": "Brauzerda ko‘rish",
    Русский: "Просмотр в браузере",
  },
  "Toggle sidebar": {
    "O‘zbekcha": "Yon panelni ochish yoki yopish",
    Русский: "Показать или скрыть боковую панель",
  },
  Navigation: { "O‘zbekcha": "Menyu", Русский: "Навигация" },
  "Refresh metrics": {
    "O‘zbekcha": "Ko‘rsatkichlarni yangilash",
    Русский: "Обновить показатели",
  },
  "Switch appearance": {
    "O‘zbekcha": "Ko‘rinishni almashtirish",
    Русский: "Сменить оформление",
  },
  "Welcome to Ryoku": {
    "O‘zbekcha": "Ryoku’ga xush kelibsiz",
    Русский: "Добро пожаловать в Ryoku",
  },
  "Explore your Linux desktop, review changes and keep recovery copies.": {
    "O‘zbekcha":
      "Linux ish stolingizni o‘rganing, o‘zgarishlarni tekshiring va zaxira nusxalarini saqlang.",
    Русский:
      "Изучайте рабочий стол Linux, проверяйте изменения и сохраняйте резервные копии.",
  },
  "This browser preview has no access to Linux services. Open the desktop app for live readings and system controls.":
    {
      "O‘zbekcha":
        "Brauzerda Linux xizmatlaridan foydalanib bo‘lmaydi. Joriy ko‘rsatkichlarni ko‘rish va tizimni boshqarish uchun ish stoli ilovasini oching.",
      Русский:
        "Браузер не имеет доступа к службам Linux. Для мониторинга и управления системой откройте настольное приложение.",
    },
  "No telemetry. AI is off by default. You choose what leaves this device.": {
    "O‘zbekcha":
      "Telemetriya yig‘ilmaydi. Sun’iy intellekt dastlab o‘chirilgan. Qaysi ma’lumotlarni yuborishni o‘zingiz tanlaysiz.",
    Русский:
      "Телеметрия не собирается. ИИ по умолчанию отключён. Вы сами выбираете, какие данные отправлять.",
  },
  "Dark theme": { "O‘zbekcha": "To‘q mavzu", Русский: "Тёмная тема" },
  "Light theme": { "O‘zbekcha": "Yorug‘ mavzu", Русский: "Светлая тема" },
  "Get started": { "O‘zbekcha": "Boshlash", Русский: "Начать" },
  "History. Use left and right arrows to explore readings.": {
    "O‘zbekcha":
      "Tarix. Ko‘rsatkichlarni ko‘rish uchun chap va o‘ng strelkalardan foydalaning.",
    Русский:
      "История. Используйте стрелки влево и вправо для просмотра показателей.",
  },
  "Waiting for readings": {
    "O‘zbekcha": "Ko‘rsatkichlar kutilmoqda",
    Русский: "Ожидание данных",
  },
  "Live readings require the Linux app": {
    "O‘zbekcha": "Joriy ko‘rsatkichlar uchun Linux ilovasi kerak",
    Русский: "Для мониторинга нужно приложение Linux",
  },
  CPU: { "O‘zbekcha": "CPU", Русский: "ЦП" },
  GPU: { "O‘zbekcha": "GPU", Русский: "ГП" },
  Memory: { "O‘zbekcha": "Xotira", Русский: "Память" },
  Storage: { "O‘zbekcha": "Disk", Русский: "Диск" },
  "CPU activity": { "O‘zbekcha": "CPU yuklamasi", Русский: "Загрузка ЦП" },
  "GPU activity": { "O‘zbekcha": "GPU yuklamasi", Русский: "Загрузка ГП" },
  "Memory activity": {
    "O‘zbekcha": "Xotiradan foydalanish",
    Русский: "Использование памяти",
  },
  "Storage activity": {
    "O‘zbekcha": "Diskdan foydalanish",
    Русский: "Использование диска",
  },
  "System overview": { "O‘zbekcha": "Tizim holati", Русский: "Обзор системы" },
  "Preview mode": {
    "O‘zbekcha": "Ko‘rib chiqish rejimi",
    Русский: "Предпросмотр",
  },
  "Your workspace": {
    "O‘zbekcha": "Ish maydoningiz",
    Русский: "Ваша рабочая среда",
  },
  "Reading system information…": {
    "O‘zbekcha": "Tizim ma’lumotlari olinmoqda…",
    Русский: "Загрузка сведений о системе…",
  },
  "Explore the controls and themes. Connect through the desktop app to see your system.":
    {
      "O‘zbekcha":
        "Boshqaruv vositalari va mavzularni ko‘rib chiqing. Tizim holatini ko‘rish uchun ish stoli ilovasini oching.",
      Русский:
        "Изучите настройки и темы. Чтобы увидеть данные системы, откройте настольное приложение.",
    },
  "Up to 90 readings · every {n}s": {
    "O‘zbekcha": "90 tagacha o‘lchov · har {n} soniyada",
    Русский: "До 90 измерений · каждые {n} с",
  },
  "At a glance": { "O‘zbekcha": "Qisqacha", Русский: "Сводка" },
  Performance: { "O‘zbekcha": "Unumdorlik", Русский: "Производительность" },
  Network: { "O‘zbekcha": "Tarmoq", Русский: "Сеть" },
  Battery: { "O‘zbekcha": "Batareya", Русский: "Батарея" },
  Uptime: { "O‘zbekcha": "Ishlash vaqti", Русский: "Время работы" },
  Updates: { "O‘zbekcha": "Yangilanishlar", Русский: "Обновления" },
  "Check now": { "O‘zbekcha": "Tekshirish", Русский: "Проверить" },
  "{n} available": {
    "O‘zbekcha": "{n} ta mavjud",
    Русский: "Доступно обновлений — {n}",
  },
  "System details": {
    "O‘zbekcha": "Tizim haqida",
    Русский: "Сведения о системе",
  },
  Kernel: { "O‘zbekcha": "Yadro", Русский: "Ядро" },
  Swap: { "O‘zbekcha": "Almashuv xotirasi", Русский: "Подкачка" },
  "Root filesystem": {
    "O‘zbekcha": "Ildiz fayl tizimi",
    Русский: "Корневая файловая система",
  },
  "Disk health": { "O‘zbekcha": "Disk holati", Русский: "Состояние диска" },
  "View SMART in Diagnostics": {
    "O‘zbekcha": "Diagnostikada SMART ma’lumotlarini ko‘rish",
    Русский: "Открыть SMART в диагностике",
  },
  "Desktop actions require the Linux app.": {
    "O‘zbekcha": "Tizimni boshqarish uchun Linux ilovasi kerak.",
    Русский: "Управление системой доступно в приложении Linux.",
  },
  "Reading…": { "O‘zbekcha": "O‘qilmoqda…", Русский: "Чтение…" },
  "Refresh to check for changes.": {
    "O‘zbekcha": "O‘zgarishlarni tekshirish uchun yangilang.",
    Русский: "Обновите данные для проверки изменений.",
  },
  "Refresh panel": {
    "O‘zbekcha": "Panelni yangilash",
    Русский: "Обновить панель",
  },
  Dismiss: { "O‘zbekcha": "Yopish", Русский: "Скрыть" },
  "Request in progress": {
    "O‘zbekcha": "So‘rov bajarilmoqda",
    Русский: "Выполнение запроса",
  },
  Review: { "O‘zbekcha": "Ko‘rib chiqish", Русский: "Просмотр" },
  Close: { "O‘zbekcha": "Yopish", Русский: "Закрыть" },
  Appearance: { "O‘zbekcha": "Ko‘rinish", Русский: "Оформление" },
  "Navigation language": {
    "O‘zbekcha": "Menyu tili",
    Русский: "Язык навигации",
  },
  "Accent color": { "O‘zbekcha": "Asosiy rang", Русский: "Цвет акцента" },
  "Light appearance": {
    "O‘zbekcha": "Yorug‘ ko‘rinish",
    Русский: "Светлая тема",
  },
  "Translucent surfaces": {
    "O‘zbekcha": "Yarim shaffof panellar",
    Русский: "Полупрозрачные панели",
  },
  "Reduce motion": {
    "O‘zbekcha": "Animatsiyalarni kamaytirish",
    Русский: "Уменьшить анимацию",
  },
  "Preferences & privacy": {
    "O‘zbekcha": "Sozlamalar va maxfiylik",
    Русский: "Настройки и конфиденциальность",
  },
  "Sensor interval": {
    "O‘zbekcha": "O‘lchov oralig‘i",
    Русский: "Интервал измерений",
  },
  "{n} seconds": { "O‘zbekcha": "{n} soniya", Русский: "{n} с" },
  "In-app completion notices": {
    "O‘zbekcha": "Bajarilgan amallar haqida ilovada xabar berish",
    Русский: "Уведомлять о завершении действий в приложении",
  },
  "Check Arch updates hourly while open": {
    "O‘zbekcha": "Ilova ochiqligida Arch yangilanishlarini har soat tekshirish",
    Русский: "Проверять обновления Arch каждый час, пока приложение открыто",
  },
  "Enable assistant": {
    "O‘zbekcha": "Yordamchini yoqish",
    Русский: "Включить помощника",
  },
  "Start at login": {
    "O‘zbekcha": "Tizimga kirganda ishga tushirish",
    Русский: "Запускать при входе",
  },
  Disable: { "O‘zbekcha": "O‘chirish", Русский: "Отключить" },
  Enable: { "O‘zbekcha": "Yoqish", Русский: "Включить" },
  "Enable on?": {
    "O‘zbekcha": "Tizimga kirganda Ryoku avtomatik ishga tushsinmi?",
    Русский: "Включить автозапуск Ryoku?",
  },
  "Disable off?": {
    "O‘zbekcha": "Ryoku avtomatik ishga tushishini o‘chirasizmi?",
    Русский: "Отключить автозапуск Ryoku?",
  },
  "No telemetry. Battery readings and package history stay on this device.": {
    "O‘zbekcha":
      "Telemetriya yig‘ilmaydi. Batareya ko‘rsatkichlari va paketlar tarixi shu qurilmada saqlanadi.",
    Русский:
      "Телеметрия не собирается. Показатели батареи и история пакетов хранятся на этом устройстве.",
  },
  Compatibility: { "O‘zbekcha": "Moslik", Русский: "Совместимость" },
  "Polkit helper available": {
    "O‘zbekcha": "Polkit yordamchisi mavjud",
    Русский: "Помощник Polkit доступен",
  },
  "Polkit helper unavailable": {
    "O‘zbekcha": "Polkit yordamchisi mavjud emas",
    Русский: "Помощник Polkit недоступен",
  },
  Installed: { "O‘zbekcha": "O‘rnatilgan", Русский: "Установлено" },
  Unavailable: { "O‘zbekcha": "Mavjud emas", Русский: "Недоступно" },
  "No entries reported.": {
    "O‘zbekcha": "Yozuvlar topilmadi.",
    Русский: "Нет записей.",
  },
  "Confirm change": {
    "O‘zbekcha": "O‘zgartirishni tasdiqlash",
    Русский: "Подтверждение изменения",
  },
  Cancel: { "O‘zbekcha": "Bekor qilish", Русский: "Отмена" },
  Confirm: { "O‘zbekcha": "Tasdiqlash", Русский: "Подтвердить" },
} satisfies Record<string, Translations>;

export function translator(lang: Language) {
  return (key: keyof typeof messages, count?: number) => {
    const text = lang === "English" ? key : (messages[key][lang] ?? key);
    return count == null ? text : text.replace("{n}", String(count));
  };
}

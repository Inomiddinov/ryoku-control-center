import type { Preferences } from "./api";

type Language = Preferences["lang"];
type Translations = Record<Exclude<Language, "English">, string>;

// English source strings double as message IDs. The compiler checks both translations.
const messages = {
  "CPU governors": {
    "O‘zbekcha": "CPU chastotasini boshqarish",
    Русский: "Регуляторы частоты ЦП",
  },
  "Changing a governor affects all compatible CPU policies. Power services may override it.":
    {
      "O‘zbekcha":
        "O‘zgarish barcha mos CPU siyosatlariga ta’sir qiladi. Quvvat xizmatlari sozlamani o‘zgartirishi mumkin.",
      Русский:
        "Изменение затронет все совместимые политики ЦП. Службы питания могут изменить настройку.",
    },
  "Review resource usage": {
    "O‘zbekcha": "Resurs sarfini ko‘rish",
    Русский: "Показать расход ресурсов",
  },
  "Processes owned by your account, ordered by resident memory. CPU is the average since each process started. Ending a process may lose unsaved work.":
    {
      "O‘zbekcha":
        "Jarayonlaringiz RAM sarfi bo‘yicha saralangan. CPU yuklamasi jarayon boshlanganidan beri o‘rtacha hisoblanadi. Jarayonni tugatish saqlanmagan ishni yo‘qotishi mumkin.",
      Русский:
        "Ваши процессы упорядочены по занятой памяти. Загрузка ЦП усреднена с момента запуска. При завершении процесса можно потерять несохранённые данные.",
    },
  "Manage user entries in ~/.config/autostart. Disabled entries are renamed with a .off suffix.":
    {
      "O‘zbekcha":
        "Avtomatik ishga tushish yozuvlari ~/.config/autostart ichida. O‘chirilgan yozuvlarga .off qo‘shiladi.",
      Русский:
        "Записи автозапуска хранятся в ~/.config/autostart. Отключённые записи получают суффикс .off.",
    },
  "Changes require the packaged helper and xdg-terminal-exec.": {
    "O‘zbekcha":
      "O‘zgartirishlar uchun paketdagi yordamchi dastur va xdg-terminal-exec kerak.",
    Русский: "Для изменений нужны помощник из пакета и xdg-terminal-exec.",
  },
  "Arch repository updates": {
    "O‘zbekcha": "Arch repozitoriylaridagi yangilanishlar",
    Русский: "Обновления репозиториев Arch",
  },
  "View nearby Wi-Fi networks. Activate saved Wi-Fi and Ethernet profiles in Saved connections. Use Join to enter credentials directly in NetworkManager’s terminal prompt. This requires xdg-terminal-exec.":
    {
      "O‘zbekcha":
        "Yaqindagi Wi-Fi tarmoqlarini ko‘ring. Wi-Fi va Ethernet profillarini saqlangan ulanishlardan yoqing. «Ulanish» tugmasi parolni NetworkManager terminalida kiritish uchun xdg-terminal-exec orqali ishlaydi.",
      Русский:
        "Посмотрите доступные сети Wi-Fi. Сохранённые профили Wi-Fi и Ethernet можно активировать в разделе подключений. Кнопка «Подключиться» откроет терминал NetworkManager для ввода пароля через xdg-terminal-exec.",
    },
  "Saved connections": {
    "O‘zbekcha": "Saqlangan ulanishlar",
    Русский: "Сохранённые подключения",
  },
  "DNS profile": { "O‘zbekcha": "DNS profili", Русский: "Профиль DNS" },
  "Address families without a server use automatic DNS. Reconnect after saving.":
    {
      "O‘zbekcha":
        "Server kiritilmagan IP versiyasi avtomatik DNS ishlatadi. Saqlagach, qayta ulaning.",
      Русский:
        "Для версии IP без сервера DNS выбирается автоматически. После сохранения подключитесь заново.",
    },
  "Scan for nearby devices. Pairing opens a terminal.": {
    "O‘zbekcha":
      "Yaqindagi qurilmalarni qidiring. Juftlash uchun terminal ochiladi.",
    Русский: "Поиск устройств поблизости. Для сопряжения откроется терминал.",
  },
  "Charge ceiling ·": {
    "O‘zbekcha": "Quvvatlash chegarasi ·",
    Русский: "Предел заряда ·",
  },
  "Reduce display brightness and use Battery saver to extend runtime.": {
    "O‘zbekcha":
      "Batareya uzoqroq yetishi uchun ekran yorqinligini pasaytiring va tejash rejimini yoqing.",
    Русский:
      "Уменьшите яркость и включите энергосбережение, чтобы продлить работу от батареи.",
  },
  "Power profiles": {
    "O‘zbekcha": "Quvvat rejimlari",
    Русский: "Профили питания",
  },
  "Recent samples · every five minutes while open": {
    "O‘zbekcha": "So‘nggi o‘lchovlar · ilova ochiqligida har besh daqiqada",
    Русский: "Последние измерения · каждые пять минут, пока приложение открыто",
  },
  "Root filesystem": {
    "O‘zbekcha": "Ildiz fayl tizimi",
    Русский: "Корневая файловая система",
  },
  "used of": { "O‘zbekcha": "ishlatilgan, jami", Русский: "занято из" },
  "Review the analysis below. Temporary files and orphan packages are reported only.":
    {
      "O‘zbekcha":
        "Quyidagi tahlilni ko‘ring. Vaqtinchalik fayllar va keraksiz bog‘liqliklar faqat ro‘yxatda ko‘rsatiladi.",
      Русский:
        "Проверьте результаты ниже. Временные файлы и осиротевшие пакеты только перечислены.",
    },
  "System checks": {
    "O‘zbekcha": "Tizim tekshiruvlari",
    Русский: "Проверки системы",
  },
  "Review failed units, drivers, dependencies and available storage. Resetting failed state clears the user service failure flags without restarting services.":
    {
      "O‘zbekcha":
        "Xatoli xizmatlar, drayverlar, bog‘liqliklar va bo‘sh joyni tekshiring. Xato belgilarini tozalash foydalanuvchi xizmatlarini qayta ishga tushirmaydi.",
      Русский:
        "Проверьте сбои служб, драйверы, зависимости и свободное место. Сброс снимает отметки о сбоях без перезапуска служб пользователя.",
    },
  "Review storage": {
    "O‘zbekcha": "Diskni ko‘rish",
    Русский: "Проверить диск",
  },
  "Configuration history": {
    "O‘zbekcha": "Sozlamalar tarixi",
    Русский: "История настроек",
  },
  "Restore local desktop configurations, including removal of files that were absent at backup time. A recovery copy is made first. Export shares only the portable theme.":
    {
      "O‘zbekcha":
        "Mahalliy sozlamalarni tiklashda nusxa olingan paytda mavjud bo‘lmagan fayllar o‘chiriladi. Avval zaxira yaratiladi. Faqat mavzu eksport qilinadi.",
      Русский:
        "При восстановлении настроек удаляются файлы, которых не было на момент копирования. Сначала создаётся резервная копия. Экспортируется только тема.",
    },
  "Import a portable theme in Theme studio": {
    "O‘zbekcha": "Mavzular bo‘limida mavzuni import qilish",
    Русский: "Импортировать тему в студии тем",
  },
  "Requires access to the Snapper root configuration.": {
    "O‘zbekcha": "Snapper root sozlamalariga kirish talab qilinadi.",
    Русский: "Требуется доступ к конфигурации root в Snapper.",
  },
  "Review PKGBUILD": {
    "O‘zbekcha": "PKGBUILD faylini ko‘rish",
    Русский: "Проверить PKGBUILD",
  },
  "Apply DNS": { "O‘zbekcha": "DNS’ni qo‘llash", Русский: "Применить DNS" },
  Verify: { "O‘zbekcha": "Tekshirish", Русский: "Проверить" },
  "Export theme": {
    "O‘zbekcha": "Mavzuni eksport qilish",
    Русский: "Экспортировать тему",
  },
  "Theme studio": { "O‘zbekcha": "Mavzular studiyasi", Русский: "Студия тем" },
  "Choose a palette and fine-tune your desktop.": {
    "O‘zbekcha": "Ranglarni tanlang va ish stolini sozlang.",
    Русский: "Выберите палитру и настройте рабочий стол.",
  },
  Import: { "O‘zbekcha": "Import qilish", Русский: "Импорт" },
  Export: { "O‘zbekcha": "Eksport qilish", Русский: "Экспорт" },
  "Use a nonblank name with letters, numbers, spaces, dots, underscores or hyphens.":
    {
      "O‘zbekcha":
        "Nom bo‘sh bo‘lmasin. Lotin harflari, raqam, bo‘sh joy, nuqta, pastki chiziq va defisdan foydalaning.",
      Русский:
        "Введите непустое имя из латинских букв, цифр, пробелов, точек, подчёркиваний или дефисов.",
    },
  "Colors & layout": {
    "O‘zbekcha": "Ranglar va joylashuv",
    Русский: "Цвета и расположение",
  },
  "Desktop integration": {
    "O‘zbekcha": "Ish stoli bilan integratsiya",
    Русский: "Интеграция с рабочим столом",
  },
  "Use installed names. Choose which configurations to write.": {
    "O‘zbekcha":
      "O‘rnatilgan nomlardan foydalaning. Qaysi sozlamalarni yozishni tanlang.",
    Русский:
      "Используйте названия установленных компонентов. Выберите настройки для записи.",
  },
  "Ryoku saves a recovery copy before writing. Restart affected apps after applying.":
    {
      "O‘zbekcha":
        "Ryoku yozishdan oldin zaxira yaratadi. So‘ng tegishli ilovalarni qayta ishga tushiring.",
      Русский:
        "Перед записью Ryoku создаёт резервную копию. Затем перезапустите затронутые приложения.",
    },
  "Apply theme": { "O‘zbekcha": "Mavzuni qo‘llash", Русский: "Применить тему" },
  Wallpaper: { "O‘zbekcha": "Fon rasmi", Русский: "Обои" },
  "Requires swww and images in ~/Pictures/Wallpapers.": {
    "O‘zbekcha": "swww va ~/Pictures/Wallpapers ichidagi rasmlar kerak.",
    Русский: "Нужны swww и изображения в ~/Pictures/Wallpapers.",
  },
  "Choose image": {
    "O‘zbekcha": "Rasm tanlash",
    Русский: "Выбрать изображение",
  },
  "Set wallpaper": {
    "O‘zbekcha": "Fon rasmini o‘rnatish",
    Русский: "Установить обои",
  },
  "Linux assistant": {
    "O‘zbekcha": "Linux yordamchisi",
    Русский: "Помощник Linux",
  },
  "Ask about errors, shell commands or performance. Answers are plain text. Nothing runs automatically.":
    {
      "O‘zbekcha":
        "Xatolar, terminal buyruqlari yoki unumdorlik haqida so‘rang. Javob oddiy matn shaklida beriladi. Buyruqlar avtomatik bajarilmaydi.",
      Русский:
        "Задайте вопрос об ошибках, командах или производительности. Ответ приходит текстом. Команды автоматически не выполняются.",
    },
  "Store in keyring": {
    "O‘zbekcha": "Kalitlar omboriga saqlash",
    Русский: "Сохранить в связке ключей",
  },
  "Forget key": { "O‘zbekcha": "Kalitni o‘chirish", Русский: "Удалить ключ" },
  "Append recent user journal warnings for review": {
    "O‘zbekcha":
      "Tekshirish uchun jurnaldagi so‘nggi ogohlantirishlarni qo‘shish",
    Русский:
      "Добавить для проверки последние предупреждения из журнала пользователя",
  },
  "I reviewed the text above and approve sending it to": {
    "O‘zbekcha":
      "Yuqoridagi matnni tekshirdim va quyidagi manzilga yuborishga roziman —",
    Русский: "Я проверил текст и разрешаю его отправку в",
  },
  ". Automatic filtering can miss secrets.": {
    "O‘zbekcha":
      ". Avtomatik filtr maxfiy ma’lumotlarni o‘tkazib yuborishi mumkin.",
    Русский:
      ". Автоматический фильтр может пропустить конфиденциальные данные.",
  },
  Power: { "O‘zbekcha": "Quvvat", Русский: "Питание" },
  Processes: { "O‘zbekcha": "Jarayonlar", Русский: "Процессы" },
  Startup: { "O‘zbekcha": "Avtomatik ishga tushirish", Русский: "Автозапуск" },
  History: { "O‘zbekcha": "Tarix", Русский: "История" },
  "Wi-Fi scan": { "O‘zbekcha": "Wi-Fi qidirish", Русский: "Поиск Wi-Fi" },
  "Restore points": {
    "O‘zbekcha": "Tiklash nuqtalari",
    Русский: "Точки восстановления",
  },
  Gaming: { "O‘zbekcha": "O‘yin", Русский: "Игровой" },
  Balanced: { "O‘zbekcha": "Muvozanatli", Русский: "Сбалансированный" },
  "Battery saver": {
    "O‘zbekcha": "Quvvat tejash",
    Русский: "Энергосбережение",
  },
  "Active profile": { "O‘zbekcha": "Faol rejim", Русский: "Активный профиль" },
  Use: { "O‘zbekcha": "Qo‘llash", Русский: "Применить" },
  "Update user Flatpaks": {
    "O‘zbekcha": "Foydalanuvchi Flatpak’larini yangilash",
    Русский: "Обновить Flatpak пользователя",
  },
  "Full system upgrade": {
    "O‘zbekcha": "Tizimni to‘liq yangilash",
    Русский: "Обновить всю систему",
  },
  "Turn on": { "O‘zbekcha": "Yoqish", Русский: "Включить" },
  "Turn off": { "O‘zbekcha": "O‘chirish", Русский: "Выключить" },
  "Scan for 10 seconds": {
    "O‘zbekcha": "10 soniya qidirish",
    Русский: "Искать 10 секунд",
  },
  Charge: { "O‘zbekcha": "Quvvat", Русский: "Заряд" },
  "Battery health": {
    "O‘zbekcha": "Batareya holati",
    Русский: "Состояние батареи",
  },
  Cycles: { "O‘zbekcha": "Sikllar", Русский: "Циклы" },
  Consumption: { "O‘zbekcha": "Sarf", Русский: "Расход" },
  Remaining: { "O‘zbekcha": "Qolgan vaqt", Русский: "Осталось" },
  State: { "O‘zbekcha": "Holat", Русский: "Состояние" },
  "Set {n}%": { "O‘zbekcha": "{n}% ga sozlash", Русский: "Установить {n}%" },
  "Reset user failures": {
    "O‘zbekcha": "Xato belgilarini tozalash",
    Русский: "Сбросить сбои пользователя",
  },
  "Create restore point": {
    "O‘zbekcha": "Tiklash nuqtasini yaratish",
    Русский: "Создать точку восстановления",
  },
  "Back up daily while Ryoku is open": {
    "O‘zbekcha": "Ryoku ochiqligida har kuni nusxa olish",
    Русский: "Ежедневное копирование при открытом Ryoku",
  },
  "Create snapshot": {
    "O‘zbekcha": "Oniy nusxa yaratish",
    Русский: "Создать снимок",
  },
  End: { "O‘zbekcha": "Tugatish", Русский: "Завершить" },
  Join: { "O‘zbekcha": "Ulanish", Русский: "Подключиться" },
  Activate: { "O‘zbekcha": "Faollashtirish", Русский: "Активировать" },
  Disconnect: { "O‘zbekcha": "Uzish", Русский: "Отключить" },
  Pair: { "O‘zbekcha": "Juftlash", Русский: "Сопряжение" },
  Connect: { "O‘zbekcha": "Ulanish", Русский: "Подключить" },
  Restore: { "O‘zbekcha": "Tiklash", Русский: "Восстановить" },
  "Trim cache": { "O‘zbekcha": "Keshni qisqartirish", Русский: "Очистить кеш" },
  "Vacuum logs": {
    "O‘zbekcha": "Eski jurnallarni tozalash",
    Русский: "Очистить старые журналы",
  },
  Background: { "O‘zbekcha": "Fon", Русский: "Фон" },
  Text: { "O‘zbekcha": "Matn", Русский: "Текст" },
  Accent: { "O‘zbekcha": "Ajratish rangi", Русский: "Акцент" },
  "Window animations": {
    "O‘zbekcha": "Oyna animatsiyalari",
    Русский: "Анимация окон",
  },
  "Super + Shift + F for fullscreen": {
    "O‘zbekcha": "To‘liq ekran uchun Super + Shift + F",
    Русский: "Полный экран по Super + Shift + F",
  },
  "Working…": { "O‘zbekcha": "Bajarilmoqda…", Русский: "Выполняется…" },
  "Send reviewed text": {
    "O‘zbekcha": "Tekshirilgan matnni yuborish",
    Русский: "Отправить проверенный текст",
  },
  "Loaded for preview": {
    "O‘zbekcha": "Ko‘rib chiqish uchun yuklandi",
    Русский: "Загружено для предпросмотра",
  },
  "Choose a valid Ryoku theme JSON file under 8 KiB.": {
    "O‘zbekcha": "8 KiB dan oshmaydigan Ryoku mavzu JSON faylini tanlang.",
    Русский: "Выберите корректный JSON темы Ryoku до 8 КиБ.",
  },
  "Cannot load saved theme.": {
    "O‘zbekcha": "Saqlangan mavzuni yuklab bo‘lmadi.",
    Русский: "Не удалось загрузить сохранённую тему.",
  },

  "Installed packages": {
    "O‘zbekcha": "O‘rnatilgan paketlar",
    Русский: "Установленные пакеты",
  },
  "Filter installed packages": {
    "O‘zbekcha": "O‘rnatilgan paketlarni qidirish",
    Русский: "Поиск по установленным пакетам",
  },
  Previous: { "O‘zbekcha": "Oldingi", Русский: "Назад" },
  Next: { "O‘zbekcha": "Keyingi", Русский: "Далее" },
  "Search repositories": {
    "O‘zbekcha": "Repozitoriylardan qidirish",
    Русский: "Поиск в репозиториях",
  },
  Search: { "O‘zbekcha": "Qidirish", Русский: "Поиск" },
  Install: { "O‘zbekcha": "O‘rnatish", Русский: "Установить" },
  Remove: { "O‘zbekcha": "O‘chirish", Русский: "Удалить" },
  Details: { "O‘zbekcha": "Batafsil", Русский: "Подробности" },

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

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const ruDir = path.join(root, 'shared/src/i18n/ru');
const enDir = path.join(root, 'shared/src/i18n/en');

/** @type {Record<string, string>} */
const translations = {
  'admin.authMethods': 'Способы входа',
  'admin.passwordLogin': 'Вход по паролю',
  'admin.passwordLoginHint': 'Разрешить вход по email и паролю',
  'admin.passwordRegistration': 'Регистрация по паролю',
  'admin.passwordRegistrationHint': 'Разрешить новым пользователям регистрироваться по email и паролю',
  'admin.oidcLogin': 'Вход через SSO',
  'admin.oidcLoginHint': 'Разрешить вход через SSO',
  'admin.oidcRegistration': 'Автосоздание аккаунтов SSO',
  'admin.oidcRegistrationHint': 'Автоматически создавать аккаунты для новых SSO-пользователей',
  'admin.envOverrideHint': 'Настройки входа по паролю задаются переменной OIDC_ONLY и здесь недоступны.',
  'admin.lockoutWarning': 'Должен остаться включён хотя бы один способ входа',
  'admin.plugins.devLinkPathPlaceholder': '/абсолютный/путь/к/вашему/плагину',
  'admin.notifications.emailPanel.title': 'Email (SMTP)',
  'admin.notifications.inappPanel.title': 'В приложении',
  'admin.group.users': 'Пользователи',
  'admin.group.config': 'Конфигурация',
  'admin.group.integration': 'Интеграции',
  'admin.group.maintenance': 'Обслуживание',
  'costs.split': 'Разделить',
  'costs.splitEqually': 'Поровну',
  'costs.splitCustom': 'Своё',
  'costs.splitTicket': 'Билет',
  'common.datepicker.prevMonth': 'Предыдущий месяц',
  'common.datepicker.nextMonth': 'Следующий месяц',
  'common.datepicker.prevYear': 'Предыдущий год',
  'common.datepicker.nextYear': 'Следующий год',
  'common.datepicker.prevYears': 'Предыдущие годы',
  'common.datepicker.nextYears': 'Следующие годы',
  'common.datepicker.selectMonth': 'Выбрать месяц',
  'common.datepicker.selectYear': 'Выбрать год',
  'common.datepicker.enterManually': 'Ввести дату вручную',
  'common.datepicker.typeDate': 'Введите дату',
  'common.datepicker.dialog': 'Выбор даты',
  'common.datepicker.clearDate': 'Очистить дату',
  'dayplan.expandAll': 'Развернуть все дни',
  'dayplan.collapseAll': 'Свернуть все дни',
  'help.title': 'Справка и документация',
  'help.search': 'Поиск по документации…',
  'help.contents': 'Содержание',
  'help.noResults': 'Страницы не найдены.',
  'help.errorBody': 'Справка загружается из wiki TREK. Проверьте соединение и попробуйте снова.',
  'journey.detail.journeyTab': 'Путешествие',
  'journey.contributors.remove': 'Убрать участника',
  'journey.contributors.removeConfirm': 'Убрать {username} из этого путешествия?',
  'journey.contributors.removed': 'Участник убран',
  'journey.contributors.removeFailed': 'Не удалось убрать участника',
  'login.insecureCookie.body':
    'Вы подключаетесь по обычному HTTP, поэтому браузер сбрасывает secure-cookie сессии TREK — следующий запрос падает с «Access token required». Решение: HTTPS или COOKIE_SECURE=false для домашней сети.',
  'login.insecureCookie.link': 'Открыть руководство по устранению неполадок',
  'nav.help': 'Справка',
  'nav.hotels': 'Отели',
  'oauth.scope.group.geo': 'Гео',
  'oauth.authorize.authorizing': 'Авторизация…',
  'oauth.authorize.loading': 'Загрузка…',
  'oauth.authorize.errorTitle': 'Ошибка авторизации',
  'oauth.authorize.loginTitle': 'Войдите, чтобы продолжить',
  'oauth.authorize.loginDescription': '{client} запрашивает доступ к вашему аккаунту TREK. Сначала войдите.',
  'oauth.authorize.loginButton': 'Войти в TREK',
  'oauth.authorize.requestLabel': 'Запрос доступа',
  'oauth.authorize.requestDescription': 'Это приложение запрашивает доступ к вашему аккаунту TREK.',
  'oauth.authorize.trustNote': 'Давайте доступ только доверенным приложениям. Данные остаются на вашем сервере.',
  'oauth.authorize.selectScope': 'Выберите хотя бы одно разрешение',
  'oauth.authorize.approveOneScope': 'Разрешить ({count} право)',
  'oauth.authorize.approveManyScopes': 'Разрешить ({count} прав)',
  'oauth.authorize.approveAccess': 'Разрешить доступ',
  'oauth.authorize.deny': 'Отклонить',
  'oauth.authorize.choosePermissions': 'Выберите, какие права выдать',
  'oauth.authorize.permissionsRequested': 'Запрашиваемые права',
  'oauth.authorize.alwaysIncluded': 'Всегда включено',
  'oauth.authorize.alwaysTool.listTrips': 'Список поездок, чтобы AI мог находить ID поездок',
  'oauth.authorize.alwaysTool.getTripSummary': 'Обзор поездки, нужный для остальных инструментов',
  'places.changeCategory': 'Сменить категорию',
  'places.categoryChanged': 'Обновлено мест: {count}',
  'reservations.import.needsReview': 'Проверить',
  'reservations.import.tryAi': 'Попробовать AI-разбор',
  'reservations.import.aiParsing': 'Разбор через AI…',
  'reservations.costsLabel': 'Расходы',
  'reservations.createExpense': 'Создать расход',
  'reservations.createExpenseHint': 'Сохранит бронь и откроет редактор расходов.',
  'reservations.linkedExpense': 'Связанный расход',
  'reservations.removeExpense': 'Убрать расход',
  'settings.tabs.offline': 'Офлайн',
  'settings.aiAlwaysRetry': 'Всегда повторять импорт бронирований через AI',
  'settings.aiAlwaysRetryHint':
    'Если стандартный парсер не смог прочитать файл, автоматически повторить через AI.',
  'settings.notificationPreferences.inapp': 'В приложении',
  'settings.currency': 'Валюта',
  'settings.currencyHint': 'Все суммы в «Расходах» пересчитываются и показываются в этой валюте.',
  'settings.tabs.appearance': 'Внешний вид',
  'settings.appearance.theme': 'Тема',
  'settings.appearance.scheme': 'Цветовая схема',
  'settings.appearance.scheme.default': 'По умолчанию',
  'settings.appearance.scheme.highContrast': 'Высокий контраст',
  'settings.appearance.scheme.indigo': 'Индиго',
  'settings.appearance.scheme.teal': 'Бирюза',
  'settings.appearance.scheme.rose': 'Роза',
  'settings.appearance.scheme.amber': 'Янтарь',
  'settings.appearance.scheme.violet': 'Фиолет',
  'settings.appearance.scheme.custom': 'Своя',
  'settings.appearance.customAccent': 'Свой акцент',
  'settings.appearance.contrastOk': 'Хороший контраст',
  'settings.appearance.contrastLow': 'Низкий контраст',
  'settings.appearance.readability': 'Читаемость',
  'settings.appearance.transparency': 'Прозрачность',
  'settings.appearance.transparencyHint':
    'Полупрозрачные «стеклянные» поверхности. Выключите для плотного фона с высоким контрастом.',
  'settings.appearance.reduceMotion': 'Меньше анимаций',
  'settings.appearance.reduceMotionHint': 'Минимизировать анимации и переходы.',
  'settings.appearance.density': 'Плотность',
  'settings.appearance.comfortable': 'Комфортная',
  'settings.appearance.compact': 'Компактная',
  'settings.appearance.textSize': 'Размер текста',
  'settings.appearance.advancedTextSizes': 'Расширенные размеры текста',
  'settings.appearance.hideAdvanced': 'Скрыть расширенные',
  'settings.appearance.tier.title': 'Заголовки',
  'settings.appearance.tier.subtitle': 'Подзаголовки',
  'settings.appearance.tier.body': 'Основной текст',
  'settings.appearance.tier.caption': 'Подписи',
  'settings.appearance.dashboardWidgets': 'Виджеты дашборда',
  'settings.appearance.dashboardWidgetsHint':
    'Показывать или скрывать виджеты дашборда отдельно на ПК и мобильном.',
  'settings.appearance.desktop': 'ПК',
  'settings.appearance.mobile': 'Мобильный',
  'settings.appearance.widget.sidebar': 'Правая колонка',
  'settings.appearance.widget.currency': 'Валюта',
  'settings.appearance.widget.timezones': 'Часовые пояса',
  'settings.appearance.widget.upcomingReservations': 'Ближайшие брони',
  'settings.appearance.widget.atlas': 'Атлас / страны',
  'settings.appearance.widget.tripsTotal': 'Всего поездок',
  'settings.appearance.widget.daysTraveled': 'Дней в пути',
  'settings.appearance.widget.distanceFlown': 'Налёт',
  'settings.appearance.reset': 'Сбросить по умолчанию',
  'settings.appearance.group.belowHero': 'Под шапкой',
  'settings.appearance.group.bottomOfPage': 'Внизу страницы',
  'settings.appearance.sidebarHint': 'Вся правая колонка. Если выключить — дашборд по центру.',
  'settings.appearance.densityHint':
    'Компактный режим уменьшает отступы, чтобы на экране помещалось больше.',
  'settings.appearance.textSizeAll': 'Всё сразу',
  'settings.appearance.perSize': 'Настроить каждый размер отдельно',
  'settings.appearance.size.large': 'Крупный',
  'settings.appearance.size.medium': 'Средний',
  'settings.appearance.size.normal': 'Обычный',
  'settings.appearance.size.small': 'Мелкий',
  'settings.appearance.preview.large': 'Крупный заголовок',
  'settings.appearance.preview.medium': 'Средний подзаголовок',
  'settings.appearance.preview.normal': 'Обычный текст',
  'settings.appearance.preview.small': 'Мелкая подпись / адрес',
  'settings.appearance.example.large': 'Заголовки, крупные числа',
  'settings.appearance.example.medium': 'Подзаголовки',
  'settings.appearance.example.normal': 'Названия мест, описания',
  'settings.appearance.example.small': 'Адреса, метки',
  'settings.appearance.experimental': 'Экспериментальное',
  'settings.general.languageRegion': 'Язык и регион',
  'settings.general.travelMap': 'Путешествия и карта',
  'system_notice.dev_test_modal.title': '[Dev] Тестовое уведомление',
  'system_notice.dev_test_modal.body': 'Это тестовое уведомление только для разработки.',
  'undo.changeCategory': 'Категория изменена',
};

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeValue(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

let changedFiles = 0;
let changedKeys = 0;

// Ensure nav.hotels exists in en + ru
for (const [locale, label] of [
  ['en', 'Hotels'],
  ['ru', 'Отели'],
]) {
  const navPath = path.join(root, `shared/src/i18n/${locale}/nav.ts`);
  let src = fs.readFileSync(navPath, 'utf8');
  if (!src.includes("'nav.hotels'")) {
    src = src.replace(/('nav\.help':\s*'[^']*',?\s*)/, `$1\n  'nav.hotels': '${label}',\n`);
    // if help is last before }; try another pattern
    if (!src.includes("'nav.hotels'")) {
      src = src.replace(/\n\};\s*$/, `\n  'nav.hotels': '${label}',\n};\n`);
    }
    fs.writeFileSync(navPath, src);
    console.log('added nav.hotels to', locale);
  }
}

for (const f of fs.readdirSync(ruDir).filter((x) => x.endsWith('.ts') && x !== 'index.ts')) {
  let src = fs.readFileSync(path.join(ruDir, f), 'utf8');
  let fileChanged = false;
  for (const [key, ru] of Object.entries(translations)) {
    const re = new RegExp(`('${escapeRegExp(key)}':\\s*)'((?:\\\\'|[^'])*)'`);
    if (!re.test(src)) continue;
    re.lastIndex = 0;
    const next = src.replace(re, `$1'${escapeValue(ru)}'`);
    if (next !== src) {
      src = next;
      fileChanged = true;
      changedKeys++;
    }
  }
  if (fileChanged) {
    fs.writeFileSync(path.join(ruDir, f), src);
    changedFiles++;
    console.log('updated', f);
  }
}

console.log(JSON.stringify({ changedFiles, changedKeys }));

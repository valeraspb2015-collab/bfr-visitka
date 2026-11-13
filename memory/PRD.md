# Визитка хозяина BFR — прототип
## Задача
Изолированный frontend-прототип (React + TS): редактор визитки хозяина (название, описание, город, квартиры: название, описание, цена ₽/ночь, фото URL; добавление/редактирование/удаление) и публичный предпросмотр в режимах телефон/компьютер. Данные — вымышленные демо (помечены), сохраняются в localStorage. Без сервера, авторизации, бронирования, платежей, API, публикации.
## Сделано (2026-06)
- src/vizitka/: types.ts, demoData.ts, useHostCard.ts (localStorage), components/ (EditorPanel, ApartmentEditor, Field, PublicPage, PreviewPanel, SegmentedControl, ApartmentPhoto, DemoBadge), VizitkaApp.tsx
- Сброс к демо-данным; заглушка для битого фото
- Протестировано: все 7 сценариев проходят
## Бэклог
- Изменение порядка квартир, несколько фото, тема/цвет визитки

## Итерация 2 (2026-06): 5 шаблонов дизайна
- Шаблоны: Классика, Уют, Премиум, Море/Курорт, Минимал (+ исходный «Базовый»), выбор в редакторе, данные общие
- Галерея фото (несколько URL), удобства, цена «3 500 ₽ / ночь», адрес + карта OpenStreetMap (по координатам), кнопки Telegram/WhatsApp/Макс/телефон из редактора
- Миграция старых данных localStorage (photoUrl → photoUrls)
- Файлы: src/vizitka/templates/*, links.ts, components/TemplatePicker, ContactsLocationEditor, PhotoListEditor

## Итерация 3 (2026-06): Галерея шаблонов
- Вкладка «Шаблоны»: 6 карточек с живыми миниатюрами на данных хозяина, бейдж «Текущий», кнопка «Выбрать» → редактор с этим шаблоном
- Файлы: components/TemplateGallery, TemplateThumbnail, CardPage; TEMPLATE_OPTIONS в templates/themes.ts

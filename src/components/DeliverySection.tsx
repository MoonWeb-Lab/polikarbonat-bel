import { useState } from 'react';
import { MapPin, Percent, ShieldCheck, Truck } from 'lucide-react';

const REGIONS = [
  {
    name: 'Могилевская область',
    main: 'Могилев, Бобруйск, Осиповичи, Горки, Кричев, Быхов, Шклов',
    extra: 'Костюковичи, Климовичи, Чаусы, Славгород, Кличев, Мстиславль, Белыничи, Чериков, Круглое, Кировск, Глуск, Хотимск',
  },
  {
    name: 'Минская область',
    main: 'Минск, Борисов, Солигорск, Молодечно, Жодино, Слуцк, Дзержинск',
    extra: 'Вилейка, Марьина Горка, Столбцы, Смолевичи, Несвиж, Заславль, Фаниполь, Березино, Любань, Старые Дороги, Логойск, Клецк',
  },
  {
    name: 'Гомельская область',
    main: 'Гомель, Мозырь, Жлобин, Светлогорск, Речица, Калинковичи, Рогачев',
    extra: 'Добруш, Житковичи, Хойники, Петриков, Ельск, Буда-Кошелево, Ветка, Чечерск, Наровля, Корма, Лельчицы',
  },
  {
    name: 'Брестская область',
    main: 'Брест, Барановичи, Пинск, Кобрин, Береза, Лунинец, Ивацевичи',
    extra: 'Пружаны, Иваново, Дрогичин, Ганцевичи, Жабинка, Столин, Микашевичи, Белоозерск, Малорита, Ляховичи',
  },
  {
    name: 'Гродненская область',
    main: 'Гродно, Лида, Слоним, Волковыск, Сморгонь, Новогрудок, Мосты',
    extra: 'Щучин, Ошмяны, Скидель, Березовка, Островец, Ивье, Дятлово, Свислочь, Кореличи, Вороново',
  },
  {
    name: 'Витебская область',
    main: 'Витебск, Орша, Новополоцк, Полоцк, Поставы, Глубокое, Лепель',
    extra: 'Новолукомль, Городок, Барань, Толочин, Браслав, Чашники, Миоры, Сенно, Верхнедвинск, Докшицы, Дубровно',
  },
];

export function DeliverySection() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <section id="delivery" className="scroll-mt-24 border-t border-[#E3E8DE] bg-[#EFF2EB] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1F6E3D]">
              <Truck className="h-4 w-4" aria-hidden="true" />
              Доставка и оплата
            </span>
            <h2 className="font-display mt-2 text-3xl font-extrabold text-[#111813] sm:text-4xl">
              Бесплатно доставим по всей Беларуси
            </h2>
            <p className="mt-3 text-base text-[#435247]">
              Привозим теплицы, каркасы и беседки прямо к вам на участок. Монолитный поликарбонат доставляем бесплатно от 5 листов.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-[#DCE4D5] bg-white p-4">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#1F6E3D]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-bold text-[#111813]">
                    Оплата при получении после проверки
                  </h3>
                  <p className="mt-1 text-sm text-[#435247]">
                    Сначала осматриваете каркас, поликарбонат и комплектацию фурнитуры, и только потом рассчитываетесь наличными.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-[#DCE4D5] bg-white p-4">
                <Percent className="mt-0.5 h-6 w-6 shrink-0 text-[#D95B16]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-bold text-[#111813]">
                    Скидка 20 руб. с каждой при покупке двух теплиц
                  </h3>
                  <p className="mt-1 text-sm text-[#435247]">
                    Закажите сразу две теплицы или объединитесь с соседом, чтобы сэкономить 40 рублей на одном адресе доставки.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {REGIONS.map((region) => {
              const isOpen = Boolean(expanded[region.name]);
              return (
                <div
                  key={region.name}
                  className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-[#1F6E3D]" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-[#111813]">{region.name}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#435247]">
                    {region.main}
                    {isOpen ? `, ${region.extra}` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [region.name]: !prev[region.name] }))
                    }
                    className="mt-2 cursor-pointer text-xs font-semibold text-[#1F6E3D] hover:underline"
                  >
                    {isOpen ? 'Скрыть список' : 'Показать все города'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

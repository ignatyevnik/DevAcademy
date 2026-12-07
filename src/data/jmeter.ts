import type { Course } from './types';

export const jmeterCourse: Course = {
  "slug": "jmeter",
  "title": "Apache JMeter: нагрузочное тестирование",
  "subtitle": "От первого Test Plan до distributed-нагрузки, анализа p95 и CI",
  "description": "Практический курс по Apache JMeter для тестировщиков и DevOps: как собрать Test Plan, настроить Thread Group и профиль нагрузки, параметризовать данные через CSV, извлечь токен через JSON Extractor, добавить assertions и timers, запустить тест без GUI, распределить нагрузку и разобрать отчёт. Без «клик-клик» без понимания: разберём, что именно измеряет JMeter и как не получить красивые, но бесполезные цифры.",
  "level": "Средний",
  "tags": [
    "JMeter",
    "QA",
    "Нагрузочное тестирование",
    "Performance",
    "DevOps"
  ],
  "accent": "#D22128",
  "icon": "qa-automation",
  "outcomes": [
    "Собирать Test Plan в JMeter и понимать назначение каждого элемента",
    "Настраивать Thread Group, ramp-up, плато и think time под реалистичный профиль",
    "Работать с HTTP Sampler, заголовками, cookie, редиректами и таймаутами",
    "Параметризовать тест через CSV и извлекать динамические токены",
    "Писать assertions и выбирать timers, не искажая нагрузку",
    "Запускать JMeter в non-GUI, распределённо и в CI",
    "Читать p95/p99, throughput и error rate, отделять сигнал от шума",
    "Собирать понятный отчёт с выводами и воспроизводимым профилем нагрузки"
  ],
  "requirements": [
    "Основы QA и HTTP: запрос, ответ, статус-коды, заголовки",
    "Понимание, что такое API и авторизация по токену/cookie",
    "Java 17+ и базовый терминал — понадобятся для запуска JMeter"
  ],
  "modules": [
    {
      "id": "jm-m1",
      "title": "Основы JMeter",
      "lessons": [
        {
          "id": "jm-l1",
          "title": "Зачем JMeter и как устроен нагрузочный тест",
          "minutes": 25,
          "steps": [
            {
              "id": "jm-l1-s1",
              "title": "Load, stress и spike — это разные вопросы",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Нагрузочное тестирование отвечает не на вопрос «работает ли кнопка», а на вопрос «как система ведёт себя при множестве одновременных пользователей». Load-тест проверяет ожидаемую нагрузку, stress-тест ищет предел, spike-тест имитирует резкий скачок. Смешивать их в одном прогоне — значит получить цифры, которые нельзя интерпретировать."
                },
                {
                  "type": "p",
                  "text": "JMeter — Java-приложение Apache для генерации нагрузки и измерения ответов. Вы описываете сценарий в GUI или в XML-файле .jmx, а запускаете его в headless-режиме на отдельной машине. JMeter умеет HTTP, JDBC, JMS, FTP, WebSocket и многое другое, но в этом курсе сосредоточимся на HTTP API — самом частом сценарии."
                },
                {
                  "type": "list",
                  "items": [
                    "GUI — только для разработки и отладки сценария.",
                    "CLI (`-n`) — для реальной нагрузки: GUI сам потребляет ресурсы.",
                    "Результаты — .jtl и HTML-отчёт; смотреть их нужно после прогона."
                  ]
                },
                {
                  "type": "note",
                  "text": "JMeter не «магия». Он создаёт потоки, шлёт запросы, замеряет время и считает статистику. Если профиль нагрузки или данные нереалистичны, отчёт будет красивым, но бессмысленным."
                }
              ]
            },
            {
              "id": "jm-l1-s2",
              "title": "Анатомия Test Plan",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Test Plan — корень сценария. Внутри него живут Thread Group (виртуальные пользователи), Sampler (что именно делаем), Config Element (заголовки, cookie, CSV), Assertions (что считаем успехом) и Listeners (куда пишем результаты). Элементы имеют область видимости: Config Element на уровне Test Plan действует на все Sampler внутри."
                },
                {
                  "type": "table",
                  "head": [
                    "Элемент",
                    "Что делает",
                    "Пример"
                  ],
                  "rows": [
                    [
                      "Thread Group",
                      "Задаёт число пользователей и профиль",
                      "100 потоков, ramp-up 60 с"
                    ],
                    [
                      "HTTP Request",
                      "Отправляет запрос",
                      "GET /api/products"
                    ],
                    [
                      "HTTP Header Manager",
                      "Добавляет заголовки",
                      "Authorization, Content-Type"
                    ],
                    [
                      "CSV Data Set Config",
                      "Подставляет строки из файла",
                      "логины и пароли"
                    ],
                    [
                      "JSON Extractor",
                      "Достаёт значение из ответа",
                      "access_token"
                    ],
                    [
                      "Response Assertion",
                      "Проверяет ответ",
                      "код 200 и тело"
                    ],
                    [
                      "Summary Report",
                      "Собирает метрики",
                      "p95, throughput, errors"
                    ]
                  ],
                  "caption": "Основные элементы JMeter"
                },
                {
                  "type": "p",
                  "text": "Файл .jmx — это XML. Его можно и нужно хранить в Git: так сценарий ревьюится, диффится и воспроизводится в CI. GUI редактирует тот же XML, поэтому «в JMeter нельзя версионировать» — миф."
                }
              ]
            },
            {
              "id": "jm-l1-s3",
              "title": "Проверка: основы",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Почему реальную нагрузку запускают в non-GUI режиме?",
                "options": [
                  {
                    "id": "a",
                    "text": "GUI потребляет ресурсы и искажает результаты"
                  },
                  {
                    "id": "b",
                    "text": "В non-GUI JMeter не отправляет запросы"
                  },
                  {
                    "id": "c",
                    "text": "GUI не умеет работать с HTTP"
                  },
                  {
                    "id": "d",
                    "text": "Non-GUI нужен только для отчётов"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "GUI нужен для разработки сценария. На нагрузке он добавляет накладные расходы, поэтому запускают `jmeter -n` и анализируют .jtl/HTML после прогона."
              }
            },
            {
              "id": "jm-l1-s4",
              "title": "Установка и первый запуск",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "JMeter требует Java 17+. Скачайте бинарный архив с jmeter.apache.org, распакуйте и запустите `bin/jmeter` (Windows — `bin/jmeter.bat`). Проверка версии: `jmeter -v`. Для CLI достаточно той же папки bin в PATH или полного пути."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "java -version\njmeter -v\njmeter -n -t plan.jmx -l result.jtl -e -o report",
                  "caption": "Проверка и headless-запуск"
                },
                {
                  "type": "p",
                  "text": "Первые флаги: `-n` — non-GUI, `-t` — файл сценария, `-l` — журнал результатов, `-e -o` — сгенерировать HTML-отчёт в папку. Папка отчёта должна быть пустой или отсутствовать, иначе JMeter откажется перезаписывать её."
                },
                {
                  "type": "note",
                  "text": "Для учебных прогонов используйте тестовый стенд, а не production. Нагрузка на реальный сервис без согласования — это инцидент, а не тест."
                }
              ]
            },
            {
              "id": "jm-l1-s5",
              "title": "Проверка: запуск",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения о JMeter верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "JMeter написан на Java и требует JVM"
                  },
                  {
                    "id": "b",
                    "text": ".jmx — это XML, который можно хранить в Git"
                  },
                  {
                    "id": "c",
                    "text": "GUI обязателен для запуска нагрузки"
                  },
                  {
                    "id": "d",
                    "text": "`-n` запускает JMeter без графического интерфейса"
                  },
                  {
                    "id": "e",
                    "text": "JMeter умеет только HTTP"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d"
                ],
                "explanation": "JMeter — Java-приложение; .jmx — XML; `-n` отключает GUI. JMeter поддерживает разные протоколы, а GUI нужен только для разработки."
              }
            }
          ]
        },
        {
          "id": "jm-l2",
          "title": "Первый Test Plan: HTTP Request",
          "minutes": 30,
          "steps": [
            {
              "id": "jm-l2-s1",
              "title": "Собираем минимальный сценарий",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Создайте Test Plan → Thread Group → HTTP Request. В HTTP Request укажите protocol (https), server (api.example.com), method (GET) и path (/api/products). В Thread Group оставьте 1 поток и 1 итерацию — так проще отладить."
                },
                {
                  "type": "p",
                  "text": "Добавьте View Results Tree и запустите. Проверьте: запрос ушёл, код ответа 200, тело содержит ожидаемые данные. Только после этого увеличивайте нагрузку. Отладка «сразу на 1000 потоков» — худший способ искать ошибку."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Test Plan\n└── Thread Group (1 поток, 1 цикл)\n    └── HTTP Request\n        ├── GET https://api.example.com/api/products\n        └── View Results Tree",
                  "caption": "Минимальная структура"
                }
              ]
            },
            {
              "id": "jm-l2-s2",
              "title": "Что видно в HTTP Request",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Поля Sampler: protocol, server, port, method, path, parameters/body, files, redirects, keep-alive, timeout. Для JSON API переключите Body Data и задайте Content-Type через HTTP Header Manager. Для form-urlencoded используйте Parameters."
                },
                {
                  "type": "code",
                  "lang": "xml",
                  "code": "<HTTPSamplerProxy guiclass=\"HttpTestSampleGui\" testclass=\"HTTPSamplerProxy\">\n  <stringProp name=\"HTTPSampler.domain\">api.example.com</stringProp>\n  <stringProp name=\"HTTPSampler.path\">/api/products</stringProp>\n  <stringProp name=\"HTTPSampler.method\">GET</stringProp>\n  <boolProp name=\"HTTPSampler.follow_redirects\">true</boolProp>\n  <boolProp name=\"HTTPSampler.use_keepalive\">true</boolProp>\n</HTTPSamplerProxy>",
                  "caption": "Фрагмент .jmx: HTTP Sampler"
                },
                {
                  "type": "p",
                  "text": "`follow_redirects` важен для API за прокси, `use_keepalive` — для реалистичного соединения. Таймауты задавайте явно: без них зависший запрос ждёт слишком долго и портит статистику."
                },
                {
                  "type": "note",
                  "text": "View Results Tree хранит тела ответов и быстро съедает память. В нагрузочном прогоне его отключают; для отладки — включают точечно."
                }
              ]
            },
            {
              "id": "jm-l2-s3",
              "title": "Проверка: HTTP Request",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Что задаёт HTTP Request в JMeter?",
                "options": [
                  {
                    "id": "a",
                    "text": "Один конкретный запрос: метод, URL, тело"
                  },
                  {
                    "id": "b",
                    "text": "Число виртуальных пользователей"
                  },
                  {
                    "id": "c",
                    "text": "Расписание ramp-up"
                  },
                  {
                    "id": "d",
                    "text": "Формат HTML-отчёта"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "HTTP Request — Sampler, то есть один запрос. Число пользователей и профиль задаёт Thread Group, а отчёт — Listener/CLI."
              }
            },
            {
              "id": "jm-l2-s4",
              "title": "Отладка: сначала один пользователь",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "На одном потоке проверьте не только 200, но и тело: правильный ли JSON, нет ли страницы логина вместо данных, приходит ли токен. Включите Save Response Data только на время отладки. Затем добавьте Assertion, чтобы успех определялся автоматически, а не глазами."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "jmeter -n -t first-plan.jmx -l first.jtl -e -o first-report",
                  "caption": "Первый headless-прогон"
                },
                {
                  "type": "p",
                  "text": "Если в отчёте 100% ошибок, а в GUI всё работало, проверьте: доступен ли стенд с машины запуска, не нужен ли прокси, не истекли ли тестовые данные, совпадают ли заголовки. Логи `jmeter.log` и .jtl покажут коды и сообщения."
                }
              ]
            },
            {
              "id": "jm-l2-s5",
              "title": "Практика: команда запуска",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду non-GUI запуска JMeter: сценарий plan.jmx, результаты result.jtl, HTML-отчёт в report.",
                "starterCode": "# jmeter -n ...\n",
                "mustInclude": [
                  {
                    "pattern": "^jmeter\\b",
                    "message": "Начните с jmeter."
                  },
                  {
                    "pattern": "-n\\b",
                    "message": "Добавьте -n (non-GUI)."
                  },
                  {
                    "pattern": "-t\\s+plan\\.jmx",
                    "message": "Укажите сценарий через -t plan.jmx."
                  },
                  {
                    "pattern": "-l\\s+result\\.jtl",
                    "message": "Укажите журнал через -l result.jtl."
                  },
                  {
                    "pattern": "-e\\b",
                    "message": "Добавьте -e для HTML-отчёта."
                  },
                  {
                    "pattern": "-o\\s+report",
                    "message": "Укажите папку отчёта через -o report."
                  }
                ],
                "explanation": "Команда: `jmeter -n -t plan.jmx -l result.jtl -e -o report`. Папка report должна быть пустой. Запускать из папки bin или по полному пути."
              }
            }
          ]
        },
        {
          "id": "jm-l3",
          "title": "Thread Group и профиль нагрузки",
          "minutes": 30,
          "steps": [
            {
              "id": "jm-l3-s1",
              "title": "Потоки, ramp-up и длительность",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Thread Group задаёт число потоков (виртуальных пользователей), ramp-up (за сколько секунд они появляются), число итераций или duration. Если указать duration и scheduler, JMeter будет генерировать нагрузку заданное время, а не до конца циклов."
                },
                {
                  "type": "p",
                  "text": "Ramp-up не должен быть нулевым: мгновенный вброс — это spike-тест, а не load. Плавный ramp-up даёт системе прогреться: JIT, кэши, пулы соединений. Плато — период, на котором снимают метрики; ramp-down в отчёт почти не попадает."
                },
                {
                  "type": "table",
                  "head": [
                    "Параметр",
                    "Смысл",
                    "Типично"
                  ],
                  "rows": [
                    [
                      "Threads",
                      "Одновременные пользователи",
                      "50–500"
                    ],
                    [
                      "Ramp-up",
                      "Секунды до полного числа",
                      "60–300"
                    ],
                    [
                      "Duration",
                      "Длительность плато",
                      "10–30 мин"
                    ],
                    [
                      "Loop count",
                      "Итерации на поток",
                      "1 при duration"
                    ],
                    [
                      "Think time",
                      "Пауза между запросами",
                      "2–10 с"
                    ]
                  ],
                  "caption": "Профиль нагрузки"
                }
              ]
            },
            {
              "id": "jm-l3-s2",
              "title": "Считаем нагрузку без иллюзий",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Число потоков не равно RPS. RPS зависит от времени ответа и think time. При закрытой модели: один пользователь делает запрос, ждёт ответ, думает, снова делает. Если ответ 200 мс и пауза 3 с, один пользователь даёт примерно 1 / 3,2 ≈ 0,31 RPS. 100 потоков — около 31 RPS, а не 100."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "RPS ≈ threads / (response_time + think_time)\n\n100 / (0.2 + 3.0) ≈ 31 RPS\n\nНужно 100 RPS? Увеличивайте потоки или уменьшайте паузу осознанно.",
                  "caption": "Оценка RPS"
                },
                {
                  "type": "p",
                  "text": "Для целевого RPS удобнее открытая модель или Constant Throughput Timer, но и она имеет предел: если система не успевает, очередь растёт, а JMeter не создаёт бесконечные соединения. Всегда проверяйте, что генератор нагрузки сам не стал узким местом."
                },
                {
                  "type": "note",
                  "text": "CPU, память и сеть машины с JMeter — часть результата. Если JMeter загружен на 100%, цифры latency ничего не говорят о сервере."
                }
              ]
            },
            {
              "id": "jm-l3-s3",
              "title": "Проверка: профиль",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Почему ramp-up = 0 плох для load-теста?",
                "options": [
                  {
                    "id": "a",
                    "text": "Он создаёт мгновенный spike вместо плавной нагрузки"
                  },
                  {
                    "id": "b",
                    "text": "JMeter не поддерживает ramp-up = 0"
                  },
                  {
                    "id": "c",
                    "text": "Он отключает assertions"
                  },
                  {
                    "id": "d",
                    "text": "Он уменьшает think time"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "При нулевом ramp-up все потоки стартуют одновременно: система не успевает прогреться, а метрики отражают spike, а не устойчивую нагрузку."
              }
            },
            {
              "id": "jm-l3-s4",
              "title": "Setup, teardown и realistic users",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Setup Thread Group выполняется до основной нагрузки: создать тестовых пользователей, прогреть кэш, получить токены. Teardown Thread Group — после: удалить данные, остановить окружение. Это делает прогон воспроизводимым."
                },
                {
                  "type": "p",
                  "text": "Виртуальный пользователь должен вести себя как человек: логин, просмотр, пауза, действие. Если сценарий состоит только из GET главной, вы измеряете кэш, а не бизнес-операцию. Добавьте в сценарий реалистичное распределение задач через Random Controller или несколько Thread Group."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "setUp: создать 1000 пользователей и токены\nload:  100 потоков, 20 минут, сценарий покупки\nteardown: удалить заказы и пользователей",
                  "caption": "Каркас реалистичного прогона"
                },
                {
                  "type": "note",
                  "text": "Не используйте одни и те же логин/пароль на всех потоках: получите очередь на блокировке аккаунта и ложные ошибки. Данные должны быть уникальны."
                }
              ]
            },
            {
              "id": "jm-l3-s5",
              "title": "Проверка: сценарий",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "Число потоков и RPS — не одно и то же"
                  },
                  {
                    "id": "b",
                    "text": "Think time влияет на RPS"
                  },
                  {
                    "id": "c",
                    "text": "Setup Thread Group выполняется после нагрузки"
                  },
                  {
                    "id": "d",
                    "text": "Ramp-up помогает системе прогреться"
                  },
                  {
                    "id": "e",
                    "text": "Одинаковые тестовые пользователи — хорошая практика"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d"
                ],
                "explanation": "Setup выполняется до нагрузки, teardown — после. Уникальные данные важны, иначе появляются блокировки и ложные ошибки. RPS зависит от response time и think time."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "jm-m2",
      "title": "Сценарии и данные",
      "lessons": [
        {
          "id": "jm-l4",
          "title": "HTTP Sampler: headers, cookie, редиректы",
          "minutes": 30,
          "steps": [
            {
              "id": "jm-l4-s1",
              "title": "HTTP Request Defaults",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "HTTP Request Defaults задаёт общие поля для всех HTTP Request в области: server, port, protocol, path prefix, encoding, timeout. Это уменьшает копирование и снижает риск, что один запрос пойдёт не туда. Меняете стенд — меняете одно поле."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "HTTP Request Defaults\n  protocol: https\n  server:   api.staging.example.com\n  port:     443\n  timeout:  10000 ms\n\nHTTP Request: GET /api/products\nHTTP Request: POST /api/orders",
                  "caption": "Defaults + конкретные запросы"
                },
                {
                  "type": "p",
                  "text": "Для разных окружений используйте переменные и `-Jenv=staging`: properties читаются через `${__P(env,staging)}`. Так один .jmx работает на dev/staging, а не три копии сценария."
                }
              ]
            },
            {
              "id": "jm-l4-s2",
              "title": "Header Manager и Cookie Manager",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "HTTP Header Manager добавляет заголовки: Authorization, Content-Type, Accept, X-Request-Id. Он имеет область видимости, как и другие Config Elements: на уровне Thread Group действует на все запросы внутри. Cookie Manager автоматически сохраняет Set-Cookie и отправляет cookie обратно; для API с cookie-сессией он обязателен."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Header Manager\n  Content-Type: application/json\n  Accept: application/json\n  Authorization: Bearer ${token}\n\nCookie Manager\n  clear each iteration: true/false\n  policy: standard",
                  "caption": "Типичные настройки"
                },
                {
                  "type": "p",
                  "text": "Authorization через `${token}` работает только после корреляции: токен нужно извлечь из ответа логина и сохранить в переменную. Статический токен в заголовке быстро истечёт и даст 401 — это ошибка теста, а не сервера."
                },
                {
                  "type": "note",
                  "text": "Не отключайте Cookie Manager «для скорости», если приложение использует сессию. Без cookie каждый запрос будет новым пользователем и другие результаты."
                }
              ]
            },
            {
              "id": "jm-l4-s3",
              "title": "Проверка: конфигурация",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Где JMeter хранит cookie между запросами?",
                "options": [
                  {
                    "id": "a",
                    "text": "В HTTP Cookie Manager"
                  },
                  {
                    "id": "b",
                    "text": "В Thread Group"
                  },
                  {
                    "id": "c",
                    "text": "В View Results Tree"
                  },
                  {
                    "id": "d",
                    "text": "В CSV Data Set Config"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "Cookie Manager перехватывает Set-Cookie и подставляет cookie в последующие запросы. Без него сессия не сохраняется."
              }
            },
            {
              "id": "jm-l4-s4",
              "title": "Redirects, keep-alive и proxy",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Follow Redirects включает переходы 3xx; для API чаще нужен ручной контроль, чтобы видеть, куда ведёт редирект. Keep-alive переиспользует TCP-соединение и ближе к реальному браузеру; отключение может завысить latency."
                },
                {
                  "type": "p",
                  "text": "Для записи сценария используйте HTTP(S) Test Script Recorder как прокси: настройте браузер, установите сертификат JMeter, выполните сценарий вручную, получите черновик. Запись — только начало: динамические токены, ID и CSRF придётся корреллировать вручную."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Test Plan → Non-Test Elements → HTTP(S) Test Script Recorder\n  port: 8888\n  target: api.staging.example.com\n  certificate: ApacheJMeterTemporaryRootCA.crt",
                  "caption": "Запись сценария"
                },
                {
                  "type": "note",
                  "text": "Записанный сценарий почти всегда содержит лишние запросы (картинки, аналитика, статика). Отфильтруйте их и оставьте бизнес-цепочку."
                }
              ]
            },
            {
              "id": "jm-l4-s5",
              "title": "Проверка: HTTP",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "HTTP Request Defaults уменьшает дублирование настроек"
                  },
                  {
                    "id": "b",
                    "text": "Cookie Manager нужен для cookie-сессии"
                  },
                  {
                    "id": "c",
                    "text": "Записанный сценарий всегда готов к нагрузке без правок"
                  },
                  {
                    "id": "d",
                    "text": "Keep-alive может влиять на latency"
                  },
                  {
                    "id": "e",
                    "text": "Статический токен в Header Manager — надёжная авторизация"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d"
                ],
                "explanation": "Запись требует чистки и корреляции. Статический токен истечёт. Cookie Manager и корректные заголовки обязательны для реалистичного сценария."
              }
            }
          ]
        },
        {
          "id": "jm-l5",
          "title": "Параметризация: CSV и переменные",
          "minutes": 30,
          "steps": [
            {
              "id": "jm-l5-s1",
              "title": "Переменные и properties",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "В JMeter есть переменные (локальны для потока) и properties (общие для всех потоков и задаются с `-J`). Переменные объявляют через User Defined Variables или CSV; обращение — `${name}`. Properties — `${__P(name,default)}`."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "User Defined Variables\n  baseUrl = https://api.staging.example.com\n  users   = 100\n\nCLI: jmeter -n -t plan.jmx -Jenv=staging -Jusers=200\nВ плане: ${__P(env,dev)}  ${__P(users,50)}",
                  "caption": "Переменные и properties"
                },
                {
                  "type": "p",
                  "text": "Properties удобны для окружения и числа потоков: не нужно редактировать .jmx перед каждым прогоном. Не храните в properties пароли: они попадают в отчёты и логи."
                }
              ]
            },
            {
              "id": "jm-l5-s2",
              "title": "CSV Data Set Config",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "CSV Data Set Config читает строки файла и подставляет значения в переменные. Поля: Filename, File encoding, Variable Names, Delimiter, Allow quoted data, Recycle on EOF, Stop thread on EOF, Sharing mode. Для уникальных пользователей Recycle = false, Stop thread on EOF = true."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "users.csv\nuser1,pass1,tenant-a\nuser2,pass2,tenant-b\n\nCSV Data Set Config\n  filename: users.csv\n  variable names: username,password,tenant\n  delimiter: ,\n  recycle on EOF: false\n  stop thread on EOF: true\n  sharing mode: all threads",
                  "caption": "CSV и настройки"
                },
                {
                  "type": "p",
                  "text": "Sharing mode: all threads — каждая строка выдаётся один раз на весь тест; current thread — свой курсор на поток. Для логинов обычно нужен all threads, чтобы пользователи не повторялись."
                },
                {
                  "type": "note",
                  "text": "Пути к CSV лучше делать относительными от .jmx или задавать через property, иначе CI не найдёт файл. Кодировка UTF-8 должна совпадать с File encoding."
                }
              ]
            },
            {
              "id": "jm-l5-s3",
              "title": "Проверка: CSV",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Что делает Recycle on EOF = false при Stop thread on EOF = true?",
                "options": [
                  {
                    "id": "a",
                    "text": "Когда строки кончились, поток останавливается, а не начинает файл заново"
                  },
                  {
                    "id": "b",
                    "text": "CSV читается только один раз на весь JMeter"
                  },
                  {
                    "id": "c",
                    "text": "Каждый поток получает первую строку"
                  },
                  {
                    "id": "d",
                    "text": "JMeter игнорирует CSV"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "Recycle=false запрещает повторное использование строк, Stop thread on EOF=true останавливает поток, когда данные закончились. Это предотвращает повторные логины."
              }
            },
            {
              "id": "jm-l5-s4",
              "title": "Данные, которых хватит на всех",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Если 100 потоков и 20 строк CSV, при Recycle=false большинство потоков остановится. Считайте данные заранее: потоков × итераций ≤ строк. Для 30-минутного теста с паузой 3 с один поток сделает сотни запросов —unique users нужны сотни или тысячи."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Нужно: 200 потоков × 50 итераций = 10 000 логинов\nCSV: 10 000+ уникальных строк\nИначе: остановка потоков, недогрузка и ложный «успех»",
                  "caption": "Расчёт данных"
                },
                {
                  "type": "p",
                  "text": "Для генерации используйте фикстуры или скрипт, но не храните реальные пароли. В CI данные создаёт setup-шаг, а CSV генерируется из шаблона. Секреты — через переменные окружения/секреты CI, не в Git."
                }
              ]
            },
            {
              "id": "jm-l5-s5",
              "title": "Практика: property для потока",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду запуска plan.jmx, которая передаёт JMeter property users=200 и пишет результат в result.jtl.",
                "starterCode": "# jmeter -n ...\n",
                "mustInclude": [
                  {
                    "pattern": "^jmeter\\b",
                    "message": "Начните с jmeter."
                  },
                  {
                    "pattern": "-n\\b",
                    "message": "Добавьте -n."
                  },
                  {
                    "pattern": "-t\\s+plan\\.jmx",
                    "message": "Укажите plan.jmx."
                  },
                  {
                    "pattern": "-Jusers=200\\b",
                    "message": "Передайте -Jusers=200."
                  },
                  {
                    "pattern": "-l\\s+result\\.jtl",
                    "message": "Укажите -l result.jtl."
                  }
                ],
                "explanation": "Пример: `jmeter -n -t plan.jmx -Jusers=200 -l result.jtl`. В плане число потоков можно задать как `${__P(users,50)}`."
              }
            }
          ]
        },
        {
          "id": "jm-l6",
          "title": "Корреляция: токены и динамические ID",
          "minutes": 30,
          "steps": [
            {
              "id": "jm-l6-s1",
              "title": "Что такое корреляция",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Корреляция — извлечение динамического значения из ответа и подстановка его в следующий запрос. CSRF-токен, access_token, order_id, session_id — всё это меняется от прогона к прогону и не может быть захардкожено. Без корреляции сценарий работает один раз, а на нагрузке сыпет 401/403/404."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "POST /login  →  {\"access_token\":\"eyJ...\", \"user_id\":42}\nGET /profile →  Authorization: Bearer eyJ...\nGET /orders/42 →  /orders/${user_id}",
                  "caption": "Цепочка корреляции"
                },
                {
                  "type": "p",
                  "text": "Корреляцию делают после записи/ручного разбора: найдите в ответе динамическое поле, извлеките его, сохраните в переменную и используйте в следующих Sampler. Проверьте, что значение действительно меняется между итерациями."
                }
              ]
            },
            {
              "id": "jm-l6-s2",
              "title": "JSON Extractor и Regular Expression Extractor",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "JSON Extractor использует JSONPath: `$.access_token`, `$.items[0].id`, `$..token`. Names — имя переменной, JSON Path expressions — выражение, Default Value — что подставить, если не найдено. Match No. 0 — случайное, 1 — первое, -1 — все."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "JSON Extractor (post-processor HTTP Request /login)\n  names: access_token\n  JSON Path: $.access_token\n  default: NOT_FOUND\n  match no: 1\n\nДалее: Authorization: Bearer ${access_token}",
                  "caption": "JSON Extractor"
                },
                {
                  "type": "p",
                  "text": "Regular Expression Extractor нужен для HTML/текста: Pattern `name=\"csrf\" value=\"(.+?)\"`, Template `$1$`, Match No. 1. Boundary Extractor проще, когда значение стоит между двумя известными строками. Не используйте regex для JSON, если есть JSON Extractor."
                },
                {
                  "type": "note",
                  "text": "После извлечения добавьте Debug Sampler и посмотрите переменные. Если токен = NOT_FOUND, проверьте JSONPath и структуру ответа, а не увеличивайте таймауты."
                }
              ]
            },
            {
              "id": "jm-l6-s3",
              "title": "Проверка: корреляция",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Зачем нужен JSON Extractor после логина?",
                "options": [
                  {
                    "id": "a",
                    "text": "Чтобы извлечь токен и подставить его в следующие запросы"
                  },
                  {
                    "id": "b",
                    "text": "Чтобы ускорить выполнение запроса"
                  },
                  {
                    "id": "c",
                    "text": "Чтобы создать CSV-файл"
                  },
                  {
                    "id": "d",
                    "text": "Чтобы отключить cookie"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "Экстрактор превращает динамическое значение из ответа в переменную. Без этого следующий запрос использует пустой/просроченный токен."
              }
            },
            {
              "id": "jm-l6-s4",
              "title": "Практика: логин → токен → API",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Сценарий: POST /login с JSON body, JSON Extractor `$.access_token`, затем GET /api/orders с Header `Authorization: Bearer ${access_token}`. Добавьте Response Assertion на 200 и проверку, что токен не NOT_FOUND."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "1. HTTP Request POST /login\n   Body: {\"username\":\"${username}\",\"password\":\"${password}\"}\n2. JSON Extractor: access_token = $.access_token\n3. HTTP Request GET /api/orders\n   Header: Authorization: Bearer ${access_token}\n4. Response Assertion: 200 + contains \"orders\"",
                  "caption": "Рабочая цепочка"
                },
                {
                  "type": "p",
                  "text": "Если API обновляет токен, извлекайте его после refresh и перезаписывайте переменную. Если токен живёт дольше теста, можно кэшировать его в setUp, но тогда проверяйте истечение и не делайте вид, что каждый пользователь логинится."
                }
              ]
            },
            {
              "id": "jm-l6-s5",
              "title": "Проверка: экстракторы",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "JSON Extractor использует JSONPath"
                  },
                  {
                    "id": "b",
                    "text": "Регулярка — лучший выбор для JSON-ответа"
                  },
                  {
                    "id": "c",
                    "text": "Debug Sampler показывает значения переменных"
                  },
                  {
                    "id": "d",
                    "text": "Корреляция нужна для динамических токенов и ID"
                  },
                  {
                    "id": "e",
                    "text": "Токен можно один раз захардкодить и не обновлять"
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "Для JSON используйте JSON Extractor, для HTML/текста — regex/boundary. Токены истекают, их нужно извлекать и обновлять. Debug Sampler помогает увидеть переменные."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "jm-m3",
      "title": "Проверки и запуск",
      "lessons": [
        {
          "id": "jm-l7",
          "title": "Assertions и Timers",
          "minutes": 30,
          "steps": [
            {
              "id": "jm-l7-s1",
              "title": "Assertion решает, что считать ошибкой",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Без Assertion JMeter считает ошибкой только HTTP-ошибку/исключение. Ответ 200 с телом «ошибка» или страницей логина останется «успехом». Response Assertion проверяет код, тело, заголовки. JSON Assertion — структуру и значения. Duration Assertion — время ответа. Size Assertion — размер."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Response Assertion\n  field: response code\n  pattern: 200\n\nJSON Assertion\n  $.status == \"ok\"\n\nDuration Assertion\n  max: 500 ms\n\nSize Assertion\n  < 500 KB",
                  "caption": "Четыре типа проверок"
                },
                {
                  "type": "p",
                  "text": "Область Assertion важна: на уровне Sampler — только этот запрос, на уровне Thread Group — все. Не ставьте Duration Assertion 500 мс на логин, если он легитимно занимает 2 с: получите ложные ошибки."
                }
              ]
            },
            {
              "id": "jm-l7-s2",
              "title": "Timers и think time",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Timer добавляет паузу перед Sampler. Constant Timer — фиксированная пауза, Uniform Random — случайная в диапазоне, Gaussian — нормальное распределение, Constant Throughput Timer — ограничивает RPS. Без паузы виртуальные пользователи ведут себя как боты и создают нереалистичную нагрузку."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Constant Timer: 3000 ms\nUniform Random Timer: 2000–5000 ms\nGaussian Random Timer: 3.5 s ± 1.0 s\nConstant Throughput Timer: 6000 samples/min (=100 RPS)",
                  "caption": "Выбор паузы"
                },
                {
                  "type": "p",
                  "text": "Think time должен имитировать человека: чтение страницы, заполнение формы. Для API с быстрыми вызовами пауза 2–5 с часто разумна. Для проверки пиковой пропускной способности паузу можно уменьшить, но тогда это уже другой тест с другими выводами."
                },
                {
                  "type": "note",
                  "text": "Timers складываются с временем ответа. Если 100 потоков, ответ 200 мс и пауза 3 с, RPS ≈ 31, а не 100. Считайте это до запуска, а не удивляйтесь после."
                }
              ]
            },
            {
              "id": "jm-l7-s3",
              "title": "Проверка: timer",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Какой Timer лучше имитирует случайное «время подумать» пользователя?",
                "options": [
                  {
                    "id": "a",
                    "text": "Uniform Random Timer"
                  },
                  {
                    "id": "b",
                    "text": "Constant Throughput Timer"
                  },
                  {
                    "id": "c",
                    "text": "Size Assertion"
                  },
                  {
                    "id": "d",
                    "text": "View Results Tree"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "Uniform Random Timer даёт случайную паузу в диапазоне. Constant Throughput Timer ограничивает RPS, а не имитирует поведение; Assertion/Listener — не таймеры."
              }
            },
            {
              "id": "jm-l7-s4",
              "title": "Transaction Controller и ошибки",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Transaction Controller группирует несколько Sampler в одну бизнес-операцию («Оформить заказ») и добавляет общее время. В отчёте видно, сколько стоит сценарий целиком, а не только отдельные запросы. Включите Generate parent sample, чтобы транзакция была отдельной строкой."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "Transaction Controller \"Checkout\"\n  ├── POST /cart/add\n  ├── POST /orders\n  └── GET /orders/{id}\n\nGenerate parent sample: true\nInclude duration of timers: false",
                  "caption": "Бизнес-транзакция"
                },
                {
                  "type": "p",
                  "text": "Настройте Test Plan «Continue on error» и «Start next thread loop» осознанно. Если ошибка должна останавливать пользователя — Stop Thread; если проверяем деградацию — Continue. Иначе один упавший запрос может сорвать весь прогон."
                }
              ]
            },
            {
              "id": "jm-l7-s5",
              "title": "Проверка: assertions",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "Response Assertion может проверять код и тело"
                  },
                  {
                    "id": "b",
                    "text": "Без Assertion ответ 200 с ошибкой в теле считается успехом"
                  },
                  {
                    "id": "c",
                    "text": "Duration Assertion проверяет время ответа"
                  },
                  {
                    "id": "d",
                    "text": "Transaction Controller объединяет запросы в бизнес-операцию"
                  },
                  {
                    "id": "e",
                    "text": "Timers уменьшают число потоков"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c",
                  "d"
                ],
                "explanation": "Timers добавляют паузы, а не уменьшают потоки. Без Assertion JMeter не знает о логических ошибках в теле ответа."
              }
            }
          ]
        },
        {
          "id": "jm-l8",
          "title": "CLI, distributed и CI",
          "minutes": 35,
          "steps": [
            {
              "id": "jm-l8-s1",
              "title": "Non-GUI — единственный серьёзный режим",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Нагрузку запускают командой `jmeter -n -t plan.jmx -l result.jtl -e -o report`. HTML-отчёт генерируется после прогона; папка должна быть пустой. Для длинных тестов увеличивайте heap: `HEAP=\"-Xms2g -Xmx4g\"` в `bin/jmeter` (Linux) или `set HEAP=...` (Windows)."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "export HEAP=\"-Xms2g -Xmx4g\"\njmeter -n -t checkout.jmx \\\n  -Jenv=staging -Jusers=200 \\\n  -l results/checkout.jtl \\\n  -e -o report/checkout",
                  "caption": "Headless-запуск с properties"
                },
                {
                  "type": "p",
                  "text": "JTL хранит сырые samples; HTML — агрегаты и графики. Для CI удобнее JTL + собственный порог, чем разбирать HTML. Не запускайте JMeter на той же машине, что и тестируемый сервис: вы будете мерить сами себя."
                }
              ]
            },
            {
              "id": "jm-l8-s2",
              "title": "Distributed: master/slave",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Один JMeter не бесконечен: потоки, CPU, сеть. Distributed-режим распределяет нагрузку между машинами. На worker запускают `jmeter-server`, на master указывают `remote_hosts=host1,host2` и запускают с `-R host1,host2` (или `-r` для всех из конфига)."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "# jmeter.properties на master\nremote_hosts=load1.example.com,load2.example.com\n\njmeter -n -t plan.jmx -R load1,load2 -l result.jtl\n\n# на каждом worker\njmeter-server -Djava.rmi.server.hostname=load1.example.com",
                  "caption": "Master/worker"
                },
                {
                  "type": "p",
                  "text": "Требования: одинаковая версия JMeter, доступные RMI-порты (по умолчанию 1099/50000), синхронизированное время, одинаковые CSV/плагины. Результаты собираются на master; worker не должен быть узким местом."
                },
                {
                  "type": "note",
                  "text": "Distributed не делает тест «правильным» автоматически. Если сценарий нереалистичен, десять машин просто быстрее сгенерируют неверную нагрузку."
                }
              ]
            },
            {
              "id": "jm-l8-s3",
              "title": "Проверка: CLI",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Что делает флаг `-R host1,host2`?",
                "options": [
                  {
                    "id": "a",
                    "text": "Запускает distributed-тест на указанных remote-серверах"
                  },
                  {
                    "id": "b",
                    "text": "Указывает папку отчёта"
                  },
                  {
                    "id": "c",
                    "text": "Задаёт число потоков"
                  },
                  {
                    "id": "d",
                    "text": "Включает GUI"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "`-R` задаёт remote hosts для distributed-запуска. `-o` — папка отчёта, `-J` — property, GUI отключается `-n`."
              }
            },
            {
              "id": "jm-l8-s4",
              "title": "JMeter в CI",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "В CI JMeter запускают в Docker-образе (`justb4/jmeter` или официальный), с `.jmx`, CSV и properties из репозитория. Артефакты — JTL и HTML. Порог качества можно проверить скриптом: p95, error rate, throughput; при нарушении — exit code 1."
                },
                {
                  "type": "code",
                  "lang": "yaml",
                  "code": "- name: Run JMeter\n  run: |\n    docker run --rm -v \"$PWD:/tests\" -w /tests \\\n      justb4/jmeter:latest \\\n      -n -t plan.jmx -Jenv=ci -l result.jtl -e -o report\n\n- name: Check SLO\n  run: python scripts/check_jmeter.py result.jtl",
                  "caption": "GitHub Actions: JMeter"
                },
                {
                  "type": "p",
                  "text": "Храните .jmx, CSV-шаблон и скрипт проверки в Git. Секреты — через CI secrets, не в CSV. Отчёт публикуйте артефактом. Не запускайте нагрузку на каждом pull request: это дорого и шумно; используйте nightly или отдельный стенд."
                },
                {
                  "type": "note",
                  "text": "Плагины JMeter (jpgc, PerfMon) расширяют возможности, но добавляют зависимость. В CI фиксируйте версию JMeter и набор плагинов, иначе результаты между прогонами несравнимы."
                }
              ]
            },
            {
              "id": "jm-l8-s5",
              "title": "Практика: CI-команда",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду JMeter для CI: plan.jmx, property env=ci, результат result.jtl, HTML-отчёт report.",
                "starterCode": "# jmeter -n ...\n",
                "mustInclude": [
                  {
                    "pattern": "^jmeter\\b",
                    "message": "Начните с jmeter."
                  },
                  {
                    "pattern": "-n\\b",
                    "message": "Добавьте -n."
                  },
                  {
                    "pattern": "-t\\s+plan\\.jmx",
                    "message": "Укажите plan.jmx."
                  },
                  {
                    "pattern": "-Jenv=ci\\b",
                    "message": "Передайте -Jenv=ci."
                  },
                  {
                    "pattern": "-l\\s+result\\.jtl",
                    "message": "Укажите result.jtl."
                  },
                  {
                    "pattern": "-e\\b",
                    "message": "Добавьте -e."
                  },
                  {
                    "pattern": "-o\\s+report",
                    "message": "Укажите report."
                  }
                ],
                "explanation": "Пример: `jmeter -n -t plan.jmx -Jenv=ci -l result.jtl -e -o report`. В CI папку report создают заранее или очищают перед запуском."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "jm-m4",
      "title": "Анализ и итоговый проект",
      "lessons": [
        {
          "id": "jm-l9",
          "title": "Отчёты, метрики и разбор результатов",
          "minutes": 35,
          "steps": [
            {
              "id": "jm-l9-s1",
              "title": "Что означают цифры",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Average latency прячет хвост: 100 мс среднее при 1% ответов по 10 с выглядит хорошо, но эти 1% пользователей страдают. Поэтому смотрят p90/p95/p99, throughput, error rate и число активных потоков. p95 = 500 мс означает, что 95% запросов быстрее 500 мс, а 5% — медленнее."
                },
                {
                  "type": "table",
                  "head": [
                    "Метрика",
                    "Что показывает",
                    "На что смотреть"
                  ],
                  "rows": [
                    [
                      "Samples",
                      "Сколько запросов выполнено",
                      "Достаточно ли для выводов"
                    ],
                    [
                      "Average",
                      "Среднее время",
                      "Только вместе с перцентилями"
                    ],
                    [
                      "p95/p99",
                      "Хвост задержек",
                      "SLO и опыт пользователей"
                    ],
                    [
                      "Throughput",
                      "Запросов в секунду",
                      "Сравнение с целевым RPS"
                    ],
                    [
                      "Error %",
                      "Доля ошибок",
                      "5xx/timeout отдельно от 4xx"
                    ],
                    [
                      "Received KB/s",
                      "Пропускная способность",
                      "Сеть и размер ответов"
                    ]
                  ],
                  "caption": "Метрики JMeter"
                },
                {
                  "type": "p",
                  "text": "Закон Литтла: L = λ × W (число запросов в системе = интенсивность × время ответа). Если 50 RPS и 2 с ответ, в системе в среднем 100 запросов. Это помогает понять, где очередь и почему растёт latency."
                }
              ]
            },
            {
              "id": "jm-l9-s2",
              "title": "HTML dashboard и Backend Listener",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "После `-e -o report` JMeter создаёт HTML-отчёт: summary, графики throughput/latency, ошибки по кодам, топ медленных запросов. Для мониторинга в реальном времени подключают Backend Listener к InfluxDB/Prometheus и смотрят Grafana."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "report/\n  index.html\n  statistics.json\n  content/js/dashboard.js\n  content/js/graph.js\n\nBackend Listener: InfluxDBBackendListenerClient\n  url: http://influx:8086\n  measurement: jmeter\n  percentiles: 50;90;95;99",
                  "caption": "HTML и live-метрики"
                },
                {
                  "type": "p",
                  "text": "HTML-отчёт — снимок после прогона. Для сравнения релизов храните JSON/CSV и стройте тренд. Не сравнивайте прогоны с разными профилями, данными и версиями JMeter: это разные эксперименты."
                }
              ]
            },
            {
              "id": "jm-l9-s3",
              "title": "Проверка: метрики",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Что означает p95 = 500 мс?",
                "options": [
                  {
                    "id": "a",
                    "text": "95% запросов быстрее 500 мс, 5% медленнее"
                  },
                  {
                    "id": "b",
                    "text": "Среднее время ответа 500 мс"
                  },
                  {
                    "id": "c",
                    "text": "Ошибка в 95% запросов"
                  },
                  {
                    "id": "d",
                    "text": "Через 500 мс JMeter остановится"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "p95 — 95-й перцентиль. Он показывает хвост, который скрывает среднее. Для SLO чаще важны p95/p99, а не average."
              }
            },
            {
              "id": "jm-l9-s4",
              "title": "Методика и итоговый проект",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Хороший нагрузочный отчёт отвечает: какой профиль, что делали пользователи, какие данные, какие SLO, что получилось и где узкое место. «JMeter показал 500 RPS» без контекста — не результат. Сравнивайте с baseline и отделяйте прогрев от плато."
                },
                {
                  "type": "list",
                  "items": [
                    "Зафиксируйте цель: 200 RPS, p95 < 300 мс, error < 1%.",
                    "Опишите профиль: 200 потоков, ramp-up 60 с, плато 20 мин, think time 3 с.",
                    "Проверьте генератор: CPU JMeter < 70%, сеть не насыщена.",
                    "Снимите baseline и изменения по одной переменной.",
                    "Проверьте сервер: CPU, память, БД, пулы, GC, ошибки.",
                    "Сформулируйте вывод и рекомендацию, а не только график."
                  ]
                },
                {
                  "type": "p",
                  "text": "Итоговый проект: сценарий «логин → список → оформление заказа» на тестовом стенде. Соберите .jmx с CSV, корреляцией, assertions, транзакцией и HTML-отчётом, запустите в CI и напишите вывод на 5–7 предложений."
                },
                {
                  "type": "note",
                  "text": "Не гонитесь за максимальным RPS. Цель нагрузочного теста — понять поведение системы и риск, а не поставить рекорд."
                }
              ]
            },
            {
              "id": "jm-l9-s5",
              "title": "Финальная проверка",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "p95 информативнее среднего для опыта пользователей"
                  },
                  {
                    "id": "b",
                    "text": "Throughput и response time нужно смотреть вместе"
                  },
                  {
                    "id": "c",
                    "text": "HTML-отчёт JMeter создаётся флагом -e -o"
                  },
                  {
                    "id": "d",
                    "text": "Один и тот же .jmx без изменений подходит для любых профилей"
                  },
                  {
                    "id": "e",
                    "text": "Отчёт должен содержать профиль, данные и вывод"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c",
                  "e"
                ],
                "explanation": "Профиль и данные — часть эксперимента; менять их без фиксации нельзя. Отчёт без контекста и вывода бесполезен. p95 и throughput дают разную картину."
              }
            }
          ]
        }
      ]
    }
  ]
};

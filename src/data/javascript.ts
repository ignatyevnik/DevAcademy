import type { Course } from './types';

export const javascriptCourse: Course = {
  slug: 'javascript',
  title: 'JavaScript: основы',
  subtitle: 'Типы, функции, массивы, асинхронность, DOM и современный tooling',
  description: 'JavaScript с нуля до уверенного уровня. Начинается с модуля «Старт для новичков»: что такое JavaScript, консоль, первая программа на странице, переменные и простые типы — без предположений об опыте. Дальше — функции и замыкания, объекты/массивы и функциональные методы, промисы и async/await, event loop, DOM и события, модули и npm, классы и прототипы, практикум с fetch и интерактивной страницей.',
  level: 'Новичок',
  tags: [
    'JavaScript',
    'Frontend',
    'Web',
    'Async',
    'DOM',
  ],
  accent: '#EAB308',
  icon: 'js',
  outcomes: [
    'Писать корректный JS: типы, операторы, ветвления и циклы',
    'Понимать области видимости, замыкания и hoisting',
    'Работать с объектами, массивами и функциональными методами',
    'Понимать event loop, промисы и async/await',
    'Управлять DOM, событиями и формами',
    'Использовать модули, npm и сборщики',
    'Понимать прототипы, классы и this',
    'Собрать интерактивную страницу с fetch и обработкой ошибок',
  ],
  requirements: [
    'Никакого опыта программирования: модуль «Старт для новичков» объясняет всё с нуля',
    'Браузер и желание экспериментировать в консоли',
    'HTML/CSS полезны, но не обязательны — всё нужное разберём по ходу',
    'Достаточно школьной математики',
  ],
  modules: [
    {
                "id": "js-m0",
                "title": "Старт для новичков",
                "lessons": [
                  {
                    "id": "js-intro-1",
                    "title": "Что такое JavaScript и как его запустить",
                    "minutes": 20,
                    "steps": [
                      {
                        "id": "js-intro-1-s1",
                        "title": "JavaScript делает страницу живой",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "HTML создаёт структуру страницы: заголовки, кнопки, поля. CSS оформляет: цвета, размеры, отступы. JavaScript добавляет поведение: реагирует на клики, проверяет формы, загружает данные, меняет текст без перезагрузки."
                          },
                          {
                            "type": "p",
                            "text": "JavaScript не имеет отношения к Java — это разные языки. Он работает в браузере почти на любом устройстве и не требует установки. Тот же язык можно запустить на сервере через Node.js, но начинать проще в браузере."
                          },
                          {
                            "type": "list",
                            "items": [
                              "Кнопка «Показать пароль» — JavaScript.",
                              "Проверка email до отправки формы — JavaScript.",
                              "Подгрузка новых сообщений без перезагрузки — JavaScript.",
                              "Анимация меню — часто CSS, но управлять ею может JavaScript."
                            ]
                          },
                          {
                            "type": "note",
                            "text": "В этом модуле предполагается, что вы не программировали. Если уже знаете другой язык, всё равно просмотрите: синтаксис JS имеет свои ловушки."
                          }
                        ]
                      },
                      {
                        "id": "js-intro-1-s2",
                        "title": "Консоль и первый вывод",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "Самый быстрый способ запустить JavaScript — открыть DevTools в браузере (F12 или Ctrl+Shift+I) и вкладку Console. Там можно писать команды и сразу видеть результат. Это называется REPL: прочитал, вычислил, напечатал."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "console.log(\"Привет, JavaScript!\");\n2 + 2\n\"Аня\" + \" и Борис\"",
                            "caption": "Первые команды в консоли"
                          },
                          {
                            "type": "p",
                            "text": "console.log печатает значение. Текст заключается в кавычки — одинарные, двойные или обратные. Числа пишут без кавычек. Точка с запятой в JavaScript необязательна, но с ней проще избежать неожиданностей."
                          },
                          {
                            "type": "p",
                            "text": "Чтобы запускать код в файле, создайте index.html и подключите script. Откройте страницу в браузере и смотрите консоль. Ошибки тоже появятся там — красным цветом."
                          }
                        ,
                {
                  "type": "js",
                  "js": {
                    "language": "javascript",
                    "task": "Напечатайте «Привет, JavaScript!» через console.log.",
                    "starterCode": "// ваш код\n",
                    "solution": "console.log(\"Привет, JavaScript!\");\n",
                    "expectedStdout": "Привет, JavaScript!",
                    "normalize": "trim",
                    "timeoutMs": 5000,
                    "hint": "Строка заключается в кавычки, затем точка с запятой."
                  }
                }
              ]
                      },
                      {
                        "id": "js-intro-1-s3",
                        "title": "Проверка: первый запуск",
                        "type": "quiz",
                        "quiz": {
                          "kind": "single",
                          "question": "Где быстрее всего попробовать первую команду JavaScript?",
                          "options": [
                            {
                              "id": "a",
                              "text": "В консоли DevTools браузера"
                            },
                            {
                              "id": "b",
                              "text": "В командной строке Windows без установки"
                            },
                            {
                              "id": "c",
                              "text": "В Word"
                            },
                            {
                              "id": "d",
                              "text": "В настройках браузера"
                            }
                          ],
                          "correct": [
                            "a"
                          ],
                          "explanation": "DevTools → Console позволяет выполнять код сразу. Для файлов нужен HTML и тег script, а для Node.js — установка Node."
                        }
                      },
                      {
                        "id": "js-intro-1-s4",
                        "title": "Переменные: let и const",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "Переменная — имя для значения. В современном JavaScript используют let, если значение будет меняться, и const, если нет. Старый var лучше не использовать на старте: у него странные правила видимости."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "const name = \"Аня\";\nlet age = 25;\nage = 26; // можно\n// name = \"Борис\"; // ошибка: const нельзя переприсвоить\n\nconsole.log(name, age);",
                            "caption": "let и const"
                          },
                          {
                            "type": "p",
                            "text": "Тип значения определяется автоматически: 25 — число, \"Аня\" — строка, true — логическое значение. typeof показывает тип. Но JavaScript не требует указывать тип при объявлении."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "console.log(typeof 42);      // \"number\"\nconsole.log(typeof \"текст\"); // \"string\"\nconsole.log(typeof true);    // \"boolean\"\nconsole.log(typeof undefined); // \"undefined\"",
                            "caption": "typeof"
                          }
                        ]
                      },
                      {
                        "id": "js-intro-1-s5",
                        "title": "Практика: знакомство",
                        "type": "quiz",
                        "quiz": {
                          "kind": "code",
                          "question": "Создайте переменные name (строка) и age (число) через const/let и напечатайте их через console.log.",
                          "starterCode": "// объявите name и age\n// напечатайте их\n",
                          "mustInclude": [
                            {
                              "pattern": "(?:const|let)\\s+name\\s*=",
                              "message": "Объявите name через const или let."
                            },
                            {
                              "pattern": "(?:const|let)\\s+age\\s*=",
                              "message": "Объявите age."
                            },
                            {
                              "pattern": "console\\.log\\s*\\(",
                              "message": "Напечатайте значения через console.log."
                            }
                          ],
                          "explanation": "Например: const name = \"Аня\"; let age = 25; console.log(name, age);. Строка в кавычках, число без кавычек."
                        }
                      }
                    ]
                  },
                  {
                    "id": "js-intro-2",
                    "title": "Первая программа на странице",
                    "minutes": 20,
                    "steps": [
                      {
                        "id": "js-intro-2-s1",
                        "title": "HTML, script и DOM",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "Браузер читает HTML и строит дерево элементов — DOM. JavaScript может находить элементы и менять их. Например, document.querySelector(\"h1\") находит первый заголовок h1, а textContent позволяет прочитать или заменить текст."
                          },
                          {
                            "type": "code",
                            "lang": "html",
                            "code": "<!doctype html>\n<html lang=\"ru\">\n  <body>\n    <h1 id=\"title\">Привет</h1>\n    <button id=\"change\">Изменить</button>\n    <script src=\"app.js\" defer></script>\n  </body>\n</html>",
                            "caption": "HTML со скриптом"
                          },
                          {
                            "type": "p",
                            "text": "Атрибут defer просит браузер сначала разобрать HTML, а потом выполнить скрипт. Без него скрипт в head может не найти элементы, которых ещё нет. Это самая частая причина ошибки «Cannot read properties of null»."
                          }
                        ]
                      },
                      {
                        "id": "js-intro-2-s2",
                        "title": "Событие клика",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "Событие — это сигнал, что что-то произошло: клик, ввод, отправка формы. Мы добавляем обработчик — функцию, которая выполнится при событии. addEventListener(\"click\", ...) связывает кнопку и действие."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "const title = document.querySelector(\"#title\");\nconst button = document.querySelector(\"#change\");\n\nbutton.addEventListener(\"click\", () => {\n  title.textContent = \"Текст изменён!\";\n});",
                            "caption": "app.js"
                          },
                          {
                            "type": "p",
                            "text": "Стрелочная функция () => { ... } — короткая запись функции. Она выполнится не сразу, а когда пользователь нажмёт кнопку. Это называется обратным вызовом."
                          },
                          {
                            "type": "p",
                            "text": "Если элемент не найден, querySelector вернёт null, и обращение к свойству вызовет ошибку. Проверьте id в HTML и в JS: они должны совпадать, включая регистр."
                          }
                        ]
                      },
                      {
                        "id": "js-intro-2-s3",
                        "title": "Проверка: DOM и события",
                        "type": "quiz",
                        "quiz": {
                          "kind": "single",
                          "question": "Что делает addEventListener(\"click\", handler)?",
                          "options": [
                            {
                              "id": "a",
                              "text": "Вызывает handler сразу при загрузке"
                            },
                            {
                              "id": "b",
                              "text": "Регистрирует функцию, которая выполнится при клике"
                            },
                            {
                              "id": "c",
                              "text": "Удаляет элемент со страницы"
                            },
                            {
                              "id": "d",
                              "text": "Меняет цвет кнопки навсегда"
                            }
                          ],
                          "correct": [
                            "b"
                          ],
                          "explanation": "addEventListener подписывает элемент на событие. Функция-обработчик будет вызвана позже, когда событие произойдёт."
                        }
                      },
                      {
                        "id": "js-intro-2-s4",
                        "title": "DevTools: ошибки и отладка",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "В DevTools есть вкладки Elements, Console, Sources и Network. Elements показывает DOM, Console — вывод и ошибки, Sources позволяет ставить точки останова. Начните с Console: там видно, на какой строке произошла ошибка."
                          },
                          {
                            "type": "p",
                            "text": "Если код не работает, проверьте по порядку: подключён ли файл, правильный ли путь, нет ли опечатки в id, не выполнился ли скрипт раньше DOM. Часто помогает console.log(\"дошли сюда\") в ключевых местах."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "console.log(\"скрипт загружен\");\nconst button = document.querySelector(\"#change\");\nconsole.log(\"кнопка:\", button); // null? значит, id не совпал",
                            "caption": "Проверка элементов"
                          },
                          {
                            "type": "note",
                            "text": "Не оставляйте console.log с паролями и токенами: консоль доступна любому, кто откроет DevTools."
                          }
                        ]
                      },
                      {
                        "id": "js-intro-2-s5",
                        "title": "Практика: изменить текст",
                        "type": "quiz",
                        "quiz": {
                          "kind": "code",
                          "question": "Найдите элемент с id=\"title\" и при клике на #change замените его текст на «Готово». Используйте addEventListener.",
                          "starterCode": "const title = document.querySelector(\"#title\");\nconst button = document.querySelector(\"#change\");\n\n// добавьте обработчик\n",
                          "mustInclude": [
                            {
                              "pattern": "querySelector\\s*\\(\\s*[\"']#title",
                              "message": "Найдите #title."
                            },
                            {
                              "pattern": "addEventListener\\s*\\(\\s*[\"']click",
                              "message": "Подпишитесь на click."
                            },
                            {
                              "pattern": "textContent\\s*=",
                              "message": "Измените textContent."
                            },
                            {
                              "pattern": "Готово",
                              "message": "Установите текст «Готово»."
                            }
                          ],
                          "explanation": "button.addEventListener(\"click\", () => { title.textContent = \"Готово\"; });. Стрелочная функция выполнится при клике."
                        }
                      }
                    ]
                  },
                  {
                    "id": "js-intro-3",
                    "title": "Строки, числа и ввод",
                    "minutes": 25,
                    "steps": [
                      {
                        "id": "js-intro-3-s1",
                        "title": "Строки и шаблоны",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "Строка — это текст в кавычках. Строки можно склеивать через +, но удобнее шаблонные строки с обратными кавычками: внутри ${...} можно подставить значение. Это особенно полезно, когда частей много."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "const name = \"Аня\";\nconst age = 25;\n\nconsole.log(\"Привет, \" + name + \"!\");\nconsole.log(`Привет, ${name}! Тебе ${age} лет.`);",
                            "caption": "Конкатенация и шаблон"
                          },
                          {
                            "type": "p",
                            "text": "Строки неизменяемы: методы возвращают новую строку, а не меняют исходную. length показывает длину, toUpperCase переводит в верхний регистр, trim убирает пробелы по краям."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "const text = \"  привет  \";\nconsole.log(text.trim());          // \"привет\"\nconsole.log(text.trim().length);   // 6\nconsole.log(\"Аня\".toUpperCase());  // \"АНЯ\"",
                            "caption": "Методы строк"
                          }
                        ]
                      },
                      {
                        "id": "js-intro-3-s2",
                        "title": "Числа и преобразования",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "В JavaScript все обычные числа — числа с плавающей точкой. 1 и 1.5 — один тип number. Операторы +, -, *, / работают как в математике, но / не отбрасывает дробную часть."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "console.log(5 / 2);      // 2.5\nconsole.log(5 % 2);      // 1 — остаток\nconsole.log(2 + 3 * 4);  // 14 — умножение первым\nconsole.log(0.1 + 0.2);  // 0.30000000000000004",
                            "caption": "Арифметика"
                          },
                          {
                            "type": "p",
                            "text": "Оператор + перегружен: для чисел это сложение, для строк — склейка. Если хотя бы один операнд строка, результат станет строкой. Поэтому \"5\" + 2 даёт \"52\", а \"5\" - 2 — 3."
                          },
                          {
                            "type": "p",
                            "text": "Значение из поля ввода или prompt всегда строка. Чтобы сложить, преобразуйте его: Number(value) или parseInt. Проверяйте Number.isNaN, если пользователь мог ввести текст."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "const raw = \"42\";\nconst n = Number(raw);\nconsole.log(n + 1); // 43\nconsole.log(Number.isNaN(Number(\"abc\"))); // true",
                            "caption": "Явное преобразование"
                          }
                        ]
                      },
                      {
                        "id": "js-intro-3-s3",
                        "title": "Проверка: типы и преобразования",
                        "type": "quiz",
                        "quiz": {
                          "kind": "multiple",
                          "question": "Какие утверждения верны?",
                          "options": [
                            {
                              "id": "a",
                              "text": "Шаблонная строка использует обратные кавычки и ${...}"
                            },
                            {
                              "id": "b",
                              "text": "Оператор + всегда выполняет математическое сложение"
                            },
                            {
                              "id": "c",
                              "text": "Number(\"42\") возвращает число 42"
                            },
                            {
                              "id": "d",
                              "text": "5 / 2 даёт 2, потому что числа целые"
                            },
                            {
                              "id": "e",
                              "text": "trim() убирает пробелы по краям строки"
                            }
                          ],
                          "correct": [
                            "a",
                            "c",
                            "e"
                          ],
                          "explanation": "+ склеивает строки, если один из операндов строка. В JS нет отдельного целочисленного деления: 5 / 2 = 2.5. Для проверки чисел используйте Number и Number.isNaN."
                        }
                      },
                      {
                        "id": "js-intro-3-s4",
                        "title": "Ввод пользователя и проверка",
                        "type": "theory",
                        "blocks": [
                          {
                            "type": "p",
                            "text": "В браузере можно спросить значение через prompt, но в реальных формах используют input. Значение поля всегда строка; его нужно проверять и преобразовывать. Пустая строка, пробелы и буквы вместо цифр — обычные случаи."
                          },
                          {
                            "type": "code",
                            "lang": "javascript",
                            "code": "const input = document.querySelector(\"#age\");\nconst value = input.value.trim();\nconst age = Number(value);\n\nif (!value || Number.isNaN(age)) {\n  console.log(\"Введите число\");\n} else {\n  console.log(`Через год вам будет ${age + 1}`);\n}",
                            "caption": "Проверка поля"
                          },
                          {
                            "type": "p",
                            "text": "Сначала проверьте, что значение вообще есть, потом преобразуйте, потом проверьте результат. Не сравнивайте строку с числом через ==: используйте === и явные преобразования."
                          }
                        ]
                      },
                      {
                        "id": "js-intro-3-s5",
                        "title": "Практика: приветствие",
                        "type": "quiz",
                        "quiz": {
                          "kind": "code",
                          "question": "Напишите функцию greet(name), которая возвращает строку «Привет, <name>!». Используйте шаблонную строку или конкатенацию.",
                          "starterCode": "function greet(name) {\n  // верните приветствие\n}\n\nconsole.log(greet(\"Аня\"));\n",
                          "mustInclude": [
                            {
                              "pattern": "function\\s+greet\\s*\\(",
                              "message": "Объявите функцию greet."
                            },
                            {
                              "pattern": "return\\s+",
                              "message": "Верните строку через return."
                            },
                            {
                              "pattern": "name",
                              "message": "Используйте параметр name."
                            },
                            {
                              "pattern": "`|\\+",
                              "message": "Соберите строку через шаблон или +."
                            }
                          ],
                          "explanation": "Например: function greet(name) { return `Привет, ${name}!`; }. Не забудьте return: без него функция вернёт undefined."
                        }
                      }
                    ]
                  }
                ]
              },
    {
      id: 'js-m1',
      title: 'Основы языка',
      lessons: [
        {
          id: 'js-l1',
          title: 'Введение в JavaScript',
          minutes: 25,
          steps: [
            {
              id: 'js-l1-s1',
              title: 'Где живёт JavaScript: движок, браузер, Node',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'JavaScript — язык, который выполняется не сам по себе, а внутри программы-хоста. В браузере хост — это движок (V8 в Chrome и Edge, SpiderMonkey в Firefox, JavaScriptCore в Safari) вместе с Web API: `document`, `fetch`, `localStorage`, таймеры. В Node.js тот же V8, но другой набор API: `process`, модули `fs` и `http`, файлы и сеть без браузера. Сам язык стандартизован в ECMAScript: синтаксис, типы, операторы и встроенные объекты вроде `Array` и `Promise` одинаковы везде, а окружение различается. Отсюда два заблуждения новичка: будто JS из браузера умеет открывать файлы на диске (не умеет — песочница) и будто в Node есть DOM (нет). Движок разбирает код в дерево, компилирует в байткод, а «горячие» функции оптимизирует JIT, поэтому часть ошибок типов всплывает только на оптимизированном пути. Выполнение однопоточное: один синхронный фрагмент за раз, а ввод-вывод и таймеры ждут в очереди событий — долгий цикл блокирует отрисовку и клики.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: '// Браузер\nconsole.log(document.title);      // работает\n// console.log(process.version);   // ReferenceError\n\n// Node.js\nconsole.log(process.version);     // \'v22.x\'\n// console.log(document.title);    // ReferenceError\n\n// ECMAScript общий для всех окружений\nconsole.log([1, 2, 3].map((n) => n * 2)); // [2, 4, 6]',
                  caption: 'Один язык — разные API',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  Src[Исходный код] --> Parse[Парсер и AST]\n  Parse --> Bytecode[Байткод]\n  Bytecode --> Exec[Выполнение]\n  Bytecode --> Hot{Горячая функция?}\n  Hot -->|да| JIT[JIT-компиляция]\n  JIT --> Exec\n  Hot -->|нет| Exec\n  Exec --> Web[Web API: DOM, fetch]\n  Exec --> Node[Node API: fs, process]',
                },
                {
                  type: 'note',
                  text: 'Разные движки поддерживают новинки не одновременно: `structuredClone` или `Array.prototype.toSorted` появились позже самого языка, и в старом браузере их нет. Запускать код удобно в DevTools → Console, через `node app.js` или в онлайн-песочнице; не путайте версию ECMAScript с версией браузера.',
                },
              ],
            },
            {
              id: 'js-l1-s2',
              title: 'Подключение скрипта и консоль',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Скрипт подключают либо прямо в разметке тегом `<script>`, либо отдельным файлом. У тега три важных режима. Без атрибутов браузер останавливает разбор HTML и сразу выполняет код: страница ждёт, а при медленном сервере пользователь видит пустой экран. С `defer` файл скачивается параллельно, а выполняется после полного разбора документа и строго в порядке подключения — лучший выбор для кода, которому нужен весь DOM. С `async` файл тоже качается параллельно, но выполняется, как только готов: порядок не гарантирован, поэтому `async` подходит независимой аналитике, а не библиотеке, от которой зависят другие скрипты. Модуль (`type=module`) по умолчанию ведёт себя как `defer`, работает в строгом режиме, имеет свою область видимости и поддерживает `import`/`export`. Правило: `<script type=module src=app.js>` — в `head`, а `defer`-скрипт — перед закрывающим `body`.',
                },
                {
                  type: 'code',
                  lang: 'html',
                  code: '<!-- defer: после разбора DOM, порядок сохраняется -->\n<script src="vendor.js" defer></script>\n<script src="app.js" defer></script>\n\n<!-- модуль: строгий режим и своя область видимости -->\n<script type="module" src="main.js"></script>\n\n<!-- инлайновый код выполнится сразу, defer на него не действует -->\n<script>console.log(\'DOM ещё не построен\');</script>',
                  caption: 'Варианты подключения',
                },
                {
                  type: 'p',
                  text: '`console` — не часть языка, а API окружения: в браузере он открывается в DevTools, в Node пишет в `stdout` и `stderr`. Набор: `log` — обычный вывод, `warn` и `error` — предупреждения и ошибки (в браузере они попадают в отдельные фильтры), `info`/`debug` — второстепенное. Подстановка значений: `console.log(\'Итого: %d товара на %s\', 3, \'складе\')`. Для массива объектов удобен `console.table(items)`, для замеров — `console.time(\'load\')`/`console.timeEnd(\'load\')`, для проверки условия — `console.assert(ok, \'сообщение\')`. Ловушка: `console.log(obj)` в браузере хранит ссылку и показывает состояние в момент раскрытия, а не в момент вывода; чтобы увидеть снимок, логируйте копию — `structuredClone(obj)` или `JSON.stringify(obj, null, 2)`.',
                },
                {
                  type: 'note',
                  text: 'Ошибки новичков: подключить скрипт в `head` без `defer` и получить `null` от `document.querySelector`, потому что `body` ещё не разобран; поставить `async` библиотеке, которая зависит от другой; оставить в коде `console.log` с паролем или токеном — консоль видят все.',
                },
              ],
            },
            {
              id: 'js-l1-s3',
              title: 'Проверка: окружения и подключение',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте средство и роль.',
                pairs: [
                  {
                    left: '`document.querySelector`',
                    right: 'Web API браузера, в Node его нет',
                  },
                  {
                    left: '`process.argv`',
                    right: 'API Node.js: аргументы процесса',
                  },
                  {
                    left: '`defer`',
                    right: 'После разбора DOM, порядок сохранён',
                  },
                  {
                    left: '`async`',
                    right: 'Сразу после загрузки, порядок не важен',
                  },
                  {
                    left: '`type=module`',
                    right: 'Строгий режим и своя область видимости',
                  },
                ],
                explanation: '`document` есть только в браузере, `process` — только в Node: язык один, окружения разные. `defer` и `async` качают файл параллельно, но `defer` ждёт конца разбора и держит порядок, а `async` выполняется сразу после загрузки. Модуль — это `defer` со строгим режимом и своей областью видимости.',
              },
            },
            {
              id: 'js-l1-s4',
              title: 'Переменные, типы и строгий режим',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Объявлять переменные можно тремя способами, и разница не косметическая. `var` существует с первых версий: он поднимается в начало функции, до присваивания равен `undefined`, игнорирует блоки `{}` и разрешает повторное объявление. `let` и `const` появились в ES2015: они живут в блоке, повторно объявлять их нельзя, а до строки объявления действует временная мёртвая зона (TDZ) — обращение бросает `ReferenceError`, а не даёт `undefined`. `const` запрещает переприсваивать привязку, но не замораживает объект: `const user = {}; user.name = \'Аня\'` законно, а `user = {}` — ошибка. Выбирайте `const` по умолчанию и `let` только там, где значение действительно меняется. Строгий режим (`\'use strict\'` в начале файла или функции, а также по умолчанию в модулях и классах) убирает тихие ошибки: присваивание необъявленной переменной бросает `ReferenceError`, `this` в обычном вызове равен `undefined`, запрещены `with`, дубли параметров и запись в read-only-свойства. Модули и классы включают его автоматически, но правила стоит знать.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: '// var протекает из блока, let и const — нет\n{\n  var leaked = \'виден снаружи\';\n  let hidden = \'виден только в блоке\';\n}\nconsole.log(leaked);\n// console.log(hidden); // ReferenceError\n\n// TDZ: обращение выше объявления\n// console.log(count); // ReferenceError\nlet count = 0;\n\n// const защищает привязку, а не содержимое объекта\nconst user = { name: \'Аня\' };\nuser.name = \'Борис\';   // можно\n// user = {};         // TypeError',
                  caption: 'Область видимости и const',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    '`typeof`',
                    'Особенность',
                  ],
                  rows: [
                    [
                      'Число: `42`, `3.14`',
                      'number',
                      'Все числа — double; `NaN` и `Infinity` тоже',
                    ],
                    [
                      'Строка',
                      'string',
                      'Неизменяемая последовательность UTF-16',
                    ],
                    [
                      'Булево',
                      'boolean',
                      '`true` или `false`',
                    ],
                    [
                      '`undefined`',
                      'undefined',
                      'Значение не присвоено',
                    ],
                    [
                      '`null`',
                      'object',
                      'Отдельный тип, но `typeof` врёт исторически',
                    ],
                    [
                      'BigInt: `10n`',
                      'bigint',
                      'Целые произвольной точности',
                    ],
                    [
                      '`Symbol(\'id\')`',
                      'symbol',
                      'Уникальный ключ',
                    ],
                    [
                      'Массив или функция',
                      'object / function',
                      'Ссылочный тип',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Динамическая типизация: тип принадлежит значению, а не переменной, поэтому `let x = 1; x = \'текст\'` законно. Отсюда неожиданности приведения: `\'5\' * 2` даёт `10`, а `\'5\' + 2` — `\'52\'`. Примитивы копируются по значению, объекты — по ссылке. Для `null` берите `x === null`, для `NaN` — `Number.isNaN(x)`, для массива — `Array.isArray(x)`.',
                },
              ],
            },
            {
              id: 'js-l1-s5',
              title: 'Проверка: переменные и типы',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о переменных, типах и строгом режиме верны?',
                options: [
                  {
                    id: 'a',
                    text: '`const` запрещает менять свойства объекта',
                  },
                  {
                    id: 'b',
                    text: '`let` и `const` ограничены блоком, `var` — функцией',
                  },
                  {
                    id: 'c',
                    text: '`var` поднимается и до присваивания равен `undefined`',
                  },
                  {
                    id: 'd',
                    text: '`typeof null` возвращает `null`',
                  },
                  {
                    id: 'e',
                    text: 'В строгом режиме присваивание необъявленной переменной — `ReferenceError`',
                  },
                ],
                correct: [
                  'b',
                  'c',
                  'e',
                ],
                explanation: '`const` защищает привязку, а не объект: `user.name = \'Аня\'` остаётся допустимым. `let`/`const` блочные, `var` функциональный и поднимается как `undefined`. `typeof null` исторически даёт `object`, проверяйте `x === null`. В нестрогом режиме такое присваивание создаёт глобальную переменную, в строгом — ошибка.',
              },
            },
          ],
        },
        {
          id: 'js-l2',
          title: 'Операторы, ветвления, циклы',
          minutes: 30,
          steps: [
            {
              id: 'js-l2-s1',
              title: 'Арифметика, сравнения и логика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Арифметика работает ожидаемо: `+ - * / %` и `**`; `%` — остаток, у отрицательных чисел он тоже отрицательный. Плюс перегружен: с числом это сложение, со строкой — конкатенация, поэтому `1 + \'2\'` даёт `\'12\'`. Деление на ноль не бросает исключение: `1 / 0` — `Infinity`, `0 / 0` — `NaN`, а `NaN` не равно даже самому себе. Инкремент `i++` возвращает старое значение, `++i` — новое. Логические операторы не всегда дают boolean: `&&` возвращает первый falsy или последний операнд, `||` — первый truthy или последний; на этом строится короткое замыкание и значения по умолчанию. `??` возвращает правый операнд, только если левый `null` или `undefined`, поэтому, в отличие от `||`, не спутает `0` и пустую строку с отсутствием значения; смешивать `??` с `&&`/`||` без скобок нельзя — синтаксическая ошибка. `==` приводит типы, `===` нет. Правило: всегда `===`, а `x == null` — единственное частое исключение, идиома «ни null, ни undefined».',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'console.log(1 + \'2\');        // \'12\' — конкатенация\nconsole.log(\'6\' - \'2\');      // 4 — вычитание приводит к числу\nconsole.log(0 / 0, 1 / 0);   // NaN Infinity\nconsole.log(NaN === NaN);    // false\nconsole.log(Object.is(NaN, NaN)); // true\n\nconsole.log(0 || \'по умолчанию\'); // \'по умолчанию\'\nconsole.log(0 ?? \'по умолчанию\'); // 0\nconsole.log(null == undefined);   // true\nconsole.log([] == false);         // true: [] → \'\' → 0\nconsole.log(\'2\' < \'10\');          // false — сравнение строк',
                  caption: 'Приведение типов',
                },
                {
                  type: 'table',
                  head: [
                    'Выражение',
                    'Результат',
                    'Почему',
                  ],
                  rows: [
                    [
                      '`1 + \'2\'`',
                      '`\'12\'`',
                      'Плюс со строкой клеит',
                    ],
                    [
                      '`\'6\' / \'2\'`',
                      '`3`',
                      'Деление приводит к числу',
                    ],
                    [
                      '`\'2\' < \'10\'`',
                      '`false`',
                      'Строки сравниваются посимвольно',
                    ],
                    [
                      '`null == 0`',
                      '`false`',
                      '`null` приводится только к `undefined`',
                    ],
                    [
                      '`Boolean(\'0\')`',
                      '`true`',
                      'Непустая строка всегда truthy',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Классические ошибки: `if (x = 5)` — присваивание вместо сравнения, условие всегда истинно; цепочки `a == b == c`; ожидание, что `+` сложит числа из `input` — оттуда всегда строка, нужен `Number(value)`; `parseInt` без основания — пишите `parseInt(text, 10)`. И не полагайтесь на `==` для `null`: используйте `x === null` или `x == null` осознанно.',
                },
              ],
            },
            {
              id: 'js-l2-s2',
              title: 'Truthy/falsy, if, тернарник и switch',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В условии `if` значение приводится к boolean. Ложных (falsy) ровно восемь: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined`, `NaN`. Всё остальное истинно — включая строку `\'0\'`, строку `\'false\'`, пустой массив `[]`, пустой объект `{}` и функцию. Это ломает проверки: `if (arr.length)` работает как ожидается, а `if (arr)` для пустого массива даст `true`. Ветвление `if / else if / else` выполняет первую истинную ветку и не проверяет остальные. Тернарный оператор `cond ? a : b` — выражение, а не инструкция: им удобно выбирать значение и возвращать его, но плохо прятать побочные эффекты и вкладывать друг в друга. `switch` сравнивает строгим `===`, поэтому `switch (\'1\')` не совпадёт с `case 1`; без `break` управление проваливается в следующий `case` — иногда это делают намеренно для группировки, но чаще это баг. Когда нужно сопоставить «значение → результат», объект-словарь или `Map` обычно чище длинного `switch`.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const role = \'admin\';\n\nif (role === \'admin\') {\n  console.log(\'Полный доступ\');\n} else if (role === \'editor\') {\n  console.log(\'Редактирование\');\n} else {\n  console.log(\'Только чтение\');\n}\n\nconst limit = role === \'admin\' ? Infinity : 10;\n\nswitch (role) {\n  case \'admin\':\n  case \'owner\':            // группировка\n    console.log(\'Полный доступ\');\n    break;                 // без break провалимся дальше\n  case \'editor\':\n    console.log(\'Редактирование\');\n    break;\n  default:\n    console.log(\'Только чтение\');\n}',
                  caption: 'Ветвления: if, тернарник, switch',
                },
                {
                  type: 'list',
                  items: [
                    'Falsy-набор: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined`, `NaN` — остальное truthy.',
                    'Пустой массив и пустой объект truthy: проверяйте `arr.length` и `Object.keys(obj).length`.',
                    'В `switch` ставьте `break` или `return`, иначе проваливание; сравнение там строгое.',
                    'Тернарник — для выбора значения; вложенные заменяйте на `if`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ещё ловушки: число и строка из формы не совпадут в `switch`, хотя `==` их «примирил» бы; `default` не обязан быть последним, но так читается хуже; тернарник с `console.log` в ветках — это уже побочный эффект, пишите `if`. И помните: `||` возвращает операнд, а не boolean, поэтому `if (name || \'Гость\')` истинно всегда.',
                },
              ],
            },
            {
              id: 'js-l2-s3',
              title: 'Проверка: приведение и равенство',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что выведет `console.log(\'5\' === 5, \'5\' == 5)`?',
                options: [
                  {
                    id: 'a',
                    text: '`false true`',
                  },
                  {
                    id: 'b',
                    text: '`true true`',
                  },
                  {
                    id: 'c',
                    text: '`false false`',
                  },
                  {
                    id: 'd',
                    text: '`TypeError`: сравнивать строку и число нельзя',
                  },
                ],
                correct: [
                  'a',
                ],
                explanation: '`===` сравнивает без приведения типов: строка `\'5\'` и число `5` не равны. `==` сначала приводит операнды к числу, `\'5\'` становится `5`, и сравнение даёт `true`. Исключение — `null == undefined` (тоже `true`). Из-за таких неочевидных приведений в коде по умолчанию берут `===`.',
              },
            },
            {
              id: 'js-l2-s4',
              title: 'Циклы: for, while, for..of и for..in',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Циклы повторяют блок, пока условие истинно. Классический `for (let i = 0; i < n; i++)` выполняет инициализацию один раз, проверяет условие перед каждой итерацией и обновляет переменную после тела. `while` проверяет условие до тела, `do..while` — после, поэтому тело выполнится хотя бы раз. `for..of` перебирает значения итерируемого объекта: массива, строки, `Map`, `Set`; для массива это самый читаемый способ, и он корректно поддерживает `break` и `continue`. `for..in` перебирает перечисляемые ключи объекта, включая унаследованные из прототипа, и не гарантирует порядок для числовых ключей; для массива он вернёт строковые индексы `\'0\'`, `\'1\'`, поэтому массивы так не перебирают. Чтобы пройтись по объекту, берите `Object.entries(obj)` и деструктуризацию в `for..of` либо проверяйте `Object.hasOwn(obj, key)`. `break` выходит из ближайшего цикла, `continue` пропускает остаток тела, метки (`outer:`) позволяют выйти из вложенного цикла сразу. `forEach` не умеет `break`, для раннего выхода нужен `for..of` или `some`/`find`.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const numbers = [3, -1, 7, 2];\nlet sum = 0;\nfor (const n of numbers) {\n  if (n < 0) continue;   // пропускаем отрицательные\n  sum += n;\n}\nconsole.log(sum);        // 12\n\nconst user = { name: \'Аня\', age: 27 };\nfor (const [key, value] of Object.entries(user)) console.log(key, value);\n\nouter:\nfor (let i = 0; i < 3; i++) {\n  for (let j = 0; j < 3; j++) {\n    if (i * j === 4) break outer; // выходим сразу из обоих циклов\n    console.log(i, j);\n  }\n}',
                  caption: 'for..of, Object.entries и метка',
                },
                {
                  type: 'table',
                  head: [
                    'Цикл',
                    'Что перебирает',
                    'Когда выбирать',
                  ],
                  rows: [
                    [
                      '`for`',
                      'Индекс от начала до конца',
                      'Нужен счётчик или шаг',
                    ],
                    [
                      '`while`',
                      'Пока условие истинно',
                      'Число итераций неизвестно',
                    ],
                    [
                      '`do..while`',
                      'То же, но тело до проверки',
                      'Нужен хотя бы один проход',
                    ],
                    [
                      '`for..of`',
                      'Значения итерируемого объекта',
                      'Массивы, строки, `Map`, `Set`',
                    ],
                    [
                      '`for..in`',
                      'Ключи объекта и прототипа',
                      'Только объекты и с осторожностью',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: забыть `i++` и получить вечный цикл; перебирать массив через `for..in` и удивиться строковым индексам; ждать, что `break` внутри `switch` выйдет из цикла (он выходит только из `switch`); пытаться прервать `forEach`. Проверяйте границы: `i <= arr.length` вместо `<` даст `undefined` на последней итерации.',
                },

                {
                  "type": "js",
                  "js": {
                    "language": "javascript",
                    "task": "Сложите числа от 1 до 5 через for и напечатайте результат.",
                    "starterCode": "let sum = 0;\n// цикл и console.log\n",
                    "solution": "let sum = 0;\nfor (let i = 1; i <= 5; i++) {\n  sum += i;\n}\nconsole.log(sum);\n",
                    "expectedStdout": "15",
                    "normalize": "trim",
                    "timeoutMs": 5000,
                    "hint": "Начало sum = 0; на каждой итерации sum += i."
                  }
                }
              ],
            },
            {
              id: 'js-l2-s5',
              title: 'Проверка: цикл с for..of',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `sumPositive(numbers)`: через `for..of` просуммируйте только положительные числа и верните результат; для пустого массива — `0`.',
                starterCode: 'function sumPositive(numbers) {\n  // ваш код\n}\n',
                mustInclude: [
                  {
                    pattern: '(?:function|const|let|var)\\s+sumPositive\\b',
                    message: 'Объявите sumPositive',
                  },
                  {
                    pattern: 'for\\s*\\(\\s*(?:const|let|var)\\s+\\w+\\s+of\\s+numbers\\s*\\)',
                    message: 'Переберите numbers через for..of',
                  },
                  {
                    pattern: 'if\\s*\\(\\s*\\w+\\s*>\\s*0\\s*\\)',
                    message: 'Добавьте проверку условия n > 0',
                  },
                  {
                    pattern: 'return\\b',
                    message: 'Верните сумму',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'for\\s*\\(\\s*(?:const|let|var)\\s+\\w+\\s+in\\s+numbers',
                    message: 'for..in перебирает ключи, а нужны значения',
                  },
                  {
                    pattern: '\\.forEach\\s*\\(',
                    message: 'Нужен for..of, а не forEach',
                  },
                ],
                explanation: 'Рабочее решение: `let sum = 0; for (const n of numbers) { if (n > 0) sum += n; } return sum;`. `for..of` отдаёт значения, поэтому не нужен `numbers[i]`. Для пустого массива — `0`.',
              },
            },
          ],
        },
        {
          id: 'js-l3',
          title: 'Функции и области видимости',
          minutes: 30,
          steps: [
            {
              id: 'js-l3-s1',
              title: 'Три способа объявить функцию',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Функция — основная единица переиспользования в JavaScript, и объявить её можно по-разному. Function declaration `function sum(a, b) { return a + b; }` поднимается целиком: её можно вызвать даже строкой выше объявления. Function expression `const sum = function (a, b) { ... }` поднимает только переменную, поэтому вызов до присваивания даёт `ReferenceError` для `let`/`const` или `TypeError` для `var`, где лежит `undefined`. У именованного функционального выражения имя доступно только внутри самой функции — удобно для рекурсии и понятных стеков. Стрелка `const double = (n) => n * 2` компактна, но у неё нет собственных `this`, `arguments`, `super`, и её нельзя вызвать через `new`. Параметры поддерживают значения по умолчанию (`function f(x = 5)`), rest-параметр `...args` (настоящий массив) и деструктуризацию (`function f({ name })`). `return` завершает функцию; без него результат `undefined`. Функции — объекты первого класса: их передают аргументами, возвращают и складывают в объекты. IIFE раньше изолировала область видимости, сейчас хватает блока `{}` или модуля.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'function sum(a, b) {\n  return a + b;\n}\n\nconst multiply = function (a, b) {\n  return a * b;\n};\n\nconst double = (n) => n * 2;                // выражение возвращается неявно\nconst log = (msg) => { console.log(msg); }; // с {} нужен явный return\n\nfunction greet(name = \'гость\', ...titles) {\n  return `Привет, ${titles.join(\' \')}${name}!`;\n}\nconsole.log(greet());     // \'Привет, гость!\'\nconsole.log(sum(2, 3));   // 5',
                  caption: 'Declaration, expression и стрелка',
                },
                {
                  type: 'table',
                  head: [
                    'Форма',
                    'Hoisting',
                    'Свой `this`',
                    '`new`',
                  ],
                  rows: [
                    [
                      '`function f() {}`',
                      'Поднимается целиком',
                      'Есть',
                      'Можно',
                    ],
                    [
                      '`const f = function () {}`',
                      'Только переменная',
                      'Есть',
                      'Можно',
                    ],
                    [
                      '`const f = () => {}`',
                      'Только переменная',
                      'Нет, берёт внешний',
                      'Нельзя',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Частые ошибки: вызвать `const`-функцию до объявления и получить `ReferenceError`; взять стрелку как метод объекта и удивиться чужому `this`; забыть `return` в теле со скобками — стрелка с `{}` без `return` вернёт `undefined`; путать `...args` в объявлении (rest, собирает) и `...arr` при вызове (spread, разворачивает). И не называйте параметр `arguments` — он перекрывает встроенный объект.',
                },
              ],
            },
            {
              id: 'js-l3-s2',
              title: 'Область видимости, hoisting и замыкания',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Область видимости определяет, какие имена доступны в точке кода. В JavaScript она лексическая: функция видит переменные, объявленные там, где она написана, а не там, где вызвана. Есть глобальная область, функциональная (всё объявленное в функции, включая `var`) и блочная (`let`, `const`, параметры `catch`). `var` игнорирует блоки: объявленный в `if` или `for`, он всё равно принадлежит функции. Поиск имени идёт по цепочке: локальная область, затем внешняя, затем глобальная, и только если имени нет нигде, чтение бросает `ReferenceError`. Внутренняя переменная может затенять внешнюю. Hoisting — поднятие объявлений: `var` поднимается со значением `undefined`, function declaration — целиком с телом, а `let`/`const` до строки объявления в мёртвой зоне. Замыкание — функция вместе с её лексическим окружением: она помнит переменные, даже когда внешняя функция завершилась. Так получаются счётчики, фабрики, приватное состояние и мемоизация. Обратная сторона: замыкание держит ссылки, и большие объекты внутри — потенциальная утечка. И захватывается переменная, а не значение: в цикле с `var` все функции увидят последнее `i`, а с `let` каждая итерация получит свою привязку.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'function makeCounter() {\n  let count = 0;          // переменная живёт в замыкании\n  return {\n    increment: () => ++count,\n    value: () => count,\n  };\n}\nconst counter = makeCounter();\ncounter.increment();\ncounter.increment();\nconsole.log(counter.value()); // 2\n\n// Захватывается переменная, а не снимок значения\nfor (var i = 0; i < 3; i++) setTimeout(() => console.log(i));  // 3, 3, 3\nfor (let j = 0; j < 3; j++) setTimeout(() => console.log(j));  // 0, 1, 2',
                  caption: 'Замыкание и var против let в цикле',
                },
                {
                  type: 'list',
                  items: [
                    '`var` один на всю функцию, `let` в цикле создаёт привязку на каждую итерацию.',
                    'Function declaration поднимается целиком; `let`/`const` до объявления — TDZ.',
                    'Замыкание хранит переменную, а не снимок: значение читается при вызове.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: передать функцию без вызова (`setTimeout(myFn, 0)` верно, `setTimeout(myFn(), 0)` вызовет сразу и передаст результат); ждать, что `var` внутри `if` исчезнет после блока; объявить одноимённую переменную во вложенном блоке и потерять внешнюю; копить подписки и данные в замыканиях, получая утечки. И помните: `var` на верхнем уровне модуля не попадает в глобальный объект.',
                },
              ],
            },
            {
              id: 'js-l3-s3',
              title: 'Проверка: цепочка областей видимости',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски: как движок ищет переменную?',
                text: 'Когда вызывается функция `f`, имя `x` ищется сначала в ____ области, затем во ____ области (там, где `f` написана), затем в ____ области. Если имени нет нигде, чтение бросает `ReferenceError`.',
                blanks: [
                  {
                    accepted: [
                      'локальной',
                      'локальной области',
                      'своей',
                      'функциональной',
                    ],
                    hint: 'ближайшая к коду',
                  },
                  {
                    accepted: [
                      'внешней',
                      'внешней области',
                      'родительской',
                      'замыкающей',
                      'лексической',
                    ],
                    hint: 'место объявления f',
                  },
                  {
                    accepted: [
                      'глобальной',
                      'глобальной области',
                      'window',
                    ],
                    hint: 'самая внешняя',
                  },
                ],
                explanation: 'Поиск идёт по цепочке областей от ближайшей к внешней — это лексическая область видимости. Порядок задаёт место объявления функции, а не вызова. Если имени нет нигде, чтение бросает `ReferenceError`; присваивание в строгом режиме — тоже ошибка.',
              },
            },
            {
              id: 'js-l3-s4',
              title: 'this и чистые функции',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`this` — контекст вызова: его определяет способ вызова, а не место объявления. Правила по старшинству: `new` создаёт новый объект; явные `call`, `apply`, `bind` задают `this` сами; вызов метода `obj.method()` даёт `obj`; обычный вызов `f()` в строгом режиме даёт `undefined`, в нестрогом — глобальный объект. Стрелка собственного `this` не имеет и берёт его из внешней функции: идеально для колбэков, непригодно для методов. Ловушка «потерянного this»: `const f = obj.method; f()` — здесь `this` уже не `obj`; то же с `setTimeout(obj.method, 0)`. Лечится стрелкой-обёрткой `() => obj.method()` или `obj.method.bind(obj)`: `bind` создаёт новую функцию и фиксирует `this` навсегда, `call` и `apply` вызывают сразу (`apply` принимает массив аргументов). Чистая функция зависит только от аргументов и не имеет побочных эффектов: не меняет входные объекты и внешнее состояние, не пишет в сеть и файл, не прячет `Math.random()` и `Date.now()`. `map`, `filter`, `reduce` чисты при чистых колбэках, а `sort` и `reverse` мутируют массив: берите `toSorted` и `toReversed`.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const user = {\n  name: \'Аня\',\n  greet() { return `Привет, ${this.name}`; },\n};\nconsole.log(user.greet());   // \'Привет, Аня\'\n\nconst lost = user.greet;\n// lost(); // TypeError: this === undefined в строгом режиме\nconsole.log(user.greet.bind(user)());  // \'Привет, Аня\'\n\nconst timer = {\n  name: \'таймер\',\n  start() { setTimeout(() => console.log(this.name), 0); },\n};\n\n// Чистая функция: результат зависит только от аргументов\nconst addVat = (price, rate = 0.2) => price * (1 + rate);',
                  caption: 'Потерянный this и чистая функция',
                },
                {
                  type: 'table',
                  head: [
                    'Вызов',
                    'Чему равен `this`',
                  ],
                  rows: [
                    [
                      '`obj.method()`',
                      '`obj`',
                    ],
                    [
                      '`f()` в строгом режиме',
                      '`undefined`',
                    ],
                    [
                      '`f()` без строгого режима',
                      'Глобальный объект (`window`)',
                    ],
                    [
                      '`f.call(obj, a)`',
                      '`obj`',
                    ],
                    [
                      '`new F()`',
                      'Новый объект с прототипом `F`',
                    ],
                    [
                      '`() => this` внутри метода',
                      'Внешний `this` из места создания',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: стрелка как метод объекта (получит внешний `this`, часто `undefined`); `const f = obj.method` без `bind`; `apply` со строкой вместо массива аргументов; мутация аргумента внутри «чистой» функции (`arr.sort()` меняет вход); скрытая зависимость от `Date.now()` без параметра.',
                },
              ],
            },
            {
              id: 'js-l3-s5',
              title: 'Проверка: фиксация this',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Каким методом у функции создают новую функцию, навсегда фиксирующую текущий `this`?',
                accepted: [
                  'bind',
                  '.bind',
                  'bind()',
                  'Function.prototype.bind',
                ],
                placeholder: 'имя метода',
                hint: 'Не call и не apply: они вызывают функцию сразу.',
                explanation: '`bind` возвращает новую функцию с зафиксированным `this` и, при желании, частью аргументов: `const f = obj.method.bind(obj)`. `call` и `apply` вызывают функцию немедленно, различаясь способом передачи аргументов (список против массива). Стрелка решает ту же задачу иначе — она вообще не имеет своего `this`, а берёт внешний.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'js-m2',
      title: 'Данные и структуры',
      lessons: [
        {
          id: 'js-l4',
          title: 'Объекты и массивы',
          minutes: 28,
          steps: [
            {
              id: 'js-l4-s1',
              title: 'Литералы, доступ и изменение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Объект — это набор пар «ключ → значение». Литерал `{ name: \'Аня\', age: 30 }` создаёт обычный объект с прототипом `Object.prototype`. Ключом может быть строка или symbol: числовой ключ `{ 1: \'a\' }` станет строкой `\'1\'`. Доступ через точку — для фиксированных имён (`user.name`), через скобки — для вычисляемых (`user[key]`). Отсутствующий ключ даёт `undefined`, а не ошибку; ошибка будет только при чтении свойства у `undefined` или `null`, поэтому в цепочках ставят `?.`: `user.address?.city`. Проверка `\'key\' in obj` видит и унаследованные свойства, а `Object.hasOwn(obj, \'key\')` — только собственные. Изменение — присваивание `obj.age = 31`; `delete obj.age` удаляет свойство, но на больших объектах это дорого. Массив — объект с числовыми индексами и `length`, который на единицу больше максимального индекса, а не количество заполненных элементов. `arr.at(-1)` читает последний элемент, тогда как `arr[-1]` создаёт свойство `\'-1\'`. `Object.keys`, `Object.values`, `Object.entries` возвращают собственные перечисляемые ключи, значения и пары.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Литералы, доступ, изменение и обзор ключей',
                  code: 'const user = {\n  name: \'Аня\',\n  age: 30,\n  \'full name\': \'Аня Иванова\',\n};\n\nconst key = \'age\';\nconsole.log(user.name);          // \'Аня\'\nconsole.log(user[key]);          // 30\nconsole.log(user.address?.city); // undefined, без ошибки\n\nuser.age = 31;                   // изменить\nuser.city = \'Москва\';            // добавить\n\nconsole.log(Object.hasOwn(user, \'name\')); // true\nconsole.log(Object.keys(user));   // [\'name\', \'age\', \'full name\']\nconsole.log(Object.values(user)); // [\'Аня\', 31, \'Аня Иванова\']\nconsole.log(Object.entries(user));// [[\'name\',\'Аня\'], ...]\n\nconst nums = [10, 20, 30];\nnums[3] = 40;\nconsole.log(nums.length); // 4\nconsole.log(nums.at(-1)); // 40\nconsole.log(nums[-1]);    // undefined: это свойство \'-1\', не индекс',
                },
                {
                  type: 'list',
                  items: [
                    '`obj.key` подставляет имя `key`, а `obj[key]` — значение переменной; перепутать легко, и ошибка не падает, а молча даёт `undefined`.',
                    '`arr.length = 2` обрезает массив, а `arr[10] = 1` создаёт дыры; `Object.keys(arr)` покажет только реально существующие индексы.',
                  ],
                },
              ],
            },
            {
              id: 'js-l4-s2',
              title: 'Деструктуризация, spread и rest',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Деструктуризация — синтаксис, который «раскладывает» объект или массив на переменные. В объекте важен ключ, а не позиция: `const { name, age } = user`. Можно переименовать (`const { name: userName } = user`), задать значение по умолчанию (`const { role = \'user\' } = user`) и провалиться вглубь (`const { address: { city } } = user`). Значение по умолчанию срабатывает только при `undefined`, но не при `null`, `0` или пустой строке. В массиве важен порядок: `const [first, , third] = list` пропускает второй элемент. Rest `...` собирает остаток: `const { password, ...safe } = user` и `const [head, ...tail] = list`. Rest в параметрах функции — настоящий массив, в отличие от `arguments`. Spread `...` разворачивает итерируемое или объект: `[...a, ...b]`, `{ ...defaults, ...options }`. Порядок важен: более позднее свойство перезаписывает раннее. `{ ...obj }` копирует только собственные перечисляемые свойства, а `[...arr]` превращает дыры в `undefined`. Деструктуризация `null` или `undefined` бросает `TypeError`, поэтому при необязательных данных её комбинируют с `?? {}`.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Деструктуризация и поверхностное копирование',
                  code: 'const user = { name: \'Аня\', age: 30, role: \'admin\' };\n\nconst { name, age: years, role = \'user\' } = user;\n\nconst { password, ...safe } = user; // rest-объект\nconsole.log(safe); // { name: \'Аня\', age: 30, role: \'admin\' }\n\nconst [first, , third, ...rest] = [1, 2, 3, 4, 5];\nconsole.log(first, third, rest); // 1 3 [4, 5]\n\nconst defaults = { theme: \'light\', lang: \'ru\' };\nconst options = { theme: \'dark\' };\nconst config = { ...defaults, ...options, version: 1 };\nconsole.log(config); // { theme: \'dark\', lang: \'ru\', version: 1 }\n\nfunction sum(...nums) {          // rest-параметр — массив\n  return nums.reduce((acc, n) => acc + n, 0);\n}\nconsole.log(sum(1, 2, 3)); // 6\n\nconst original = { nested: { value: 1 } };\nconst copy = { ...original };\ncopy.nested.value = 2;\nconsole.log(original.nested.value); // 2: вложенный объект общий',
                },
                {
                  type: 'note',
                  text: 'Поверхностная копия — источник багов с состоянием. `{ ...state, user: { ...state.user, name } }` обновляет один уровень; глубже копируйте каждый уровень или берите `structuredClone`. Rest-объект — это новый объект, rest-параметр — массив аргументов.',
                },
              ],
            },
            {
              id: 'js-l4-s3',
              title: 'Проверка: выражения и их результаты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте выражение с результатом. Считайте, что `obj = { a: 1, b: 2 }`.',
                pairs: [
                  {
                    left: '`Object.entries(obj)`',
                    right: '`[[\'a\', 1], [\'b\', 2]]`',
                  },
                  {
                    left: '`Object.fromEntries([[\'x\', 10]])`',
                    right: '`{ x: 10 }`',
                  },
                  {
                    left: '`const { b, ...rest } = obj`',
                    right: '`rest` равно `{ a: 1 }`',
                  },
                  {
                    left: '`const [first, ...tail] = [1, 2, 3]`',
                    right: '`first = 1`, `tail = [2, 3]`',
                  },
                  {
                    left: '`{ ...obj, a: 9 }`',
                    right: '`{ a: 9, b: 2 }`',
                  },
                  {
                    left: '`[...\'ab\']`',
                    right: '`[\'a\', \'b\']`',
                  },
                ],
                explanation: '`Object.entries` возвращает массив пар «ключ, значение», а `Object.fromEntries` собирает объект обратно. Rest в деструктуризации собирает всё, что не перечислено явно: `b` извлечён, остался `a`. Spread объекта применяет свойства слева направо, поэтому более позднее значение побеждает, но позиция ключа сохраняется; spread строки разворачивает её на символы, потому что строка итерируема. Порядок ключей в объекте: целые индексы по возрастанию, затем строковые ключи в порядке вставки; symbols в `Object.entries` не попадают.',
              },
            },
            {
              id: 'js-l4-s4',
              title: 'Map, Set и семантика ссылок',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Примитивы (числа, строки, boolean, null, undefined, symbol, bigint) сравниваются по значению, объекты и массивы — по ссылке. `const a = { x: 1 }; const b = a;` — это один объект с двумя именами: `b.x = 2` изменит `a.x`. `const` запрещает переприсваивать имя, но не защищает содержимое. `Object.freeze(obj)` замораживает только верхний уровень, вложенные объекты остаются изменяемыми. Глубокая копия — `structuredClone(obj)`: понимает `Date`, `Map`, `Set`, `RegExp`, `ArrayBuffer` и циклы, но не копирует функции и DOM-узлы. `JSON.parse(JSON.stringify(obj))` теряет `undefined`, функции и symbol-ключи, превращает `Date` в строку, а `NaN` — в `null`, и падает на `BigInt` и циклах. `Map` — коллекция «ключ → значение» с ключами любого типа, сохраняет порядок вставки, имеет `size` и методы `set/get/has/delete/clear`; ключи сравниваются по SameValueZero: `NaN` — допустимый ключ. `Set` хранит уникальные значения и даёт `add/has/delete`; дедупликация массива — `[...new Set(arr)]`. `WeakMap` и `WeakSet` держат ключи слабо, но не перебираются и не имеют `size`.',
                },
                {
                  type: 'table',
                  head: [
                    'Структура',
                    'Ключи',
                    'Размер',
                    'Когда выбирать',
                  ],
                  rows: [
                    [
                      '`Object`',
                      'Строки и symbol',
                      '`Object.keys(obj).length`',
                      'Фиксированный набор полей, JSON, сериализация',
                    ],
                    [
                      '`Map`',
                      'Любой тип, сравнение по ссылке',
                      '`map.size`',
                      'Частые добавления и удаления, ключи-объекты, порядок вставки',
                    ],
                    [
                      '`Set`',
                      'Только значения',
                      '`set.size`',
                      'Уникальность, быстрый `has`, дедупликация',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Ссылки, глубокая копия и коллекции',
                  code: 'const original = { user: { name: \'Аня\' }, tags: [\'js\'] };\nconst shallow = { ...original };\nshallow.user.name = \'Борис\';\nconsole.log(original.user.name); // \'Борис\'\n\nconst deep = structuredClone(original);\ndeep.user.name = \'Вера\';\nconsole.log(original.user.name); // \'Борис\'\n\nconst map = new Map();\nmap.set(\'a\', 1).set(NaN, 2).set(original, 3);\nconsole.log(map.size, map.get(NaN)); // 3 2\nfor (const [key, value] of map) { /* порядок вставки */ }\n\nconst unique = [...new Set([1, 2, 2, 3])]; // [1, 2, 3]\nconst plain = Object.fromEntries(map); // ключи-объекты станут \'[object Object]\'',
                },
                {
                  type: 'note',
                  text: '`Object.freeze` не делает объект неизменяемым глубоко. Если нужна настоящая неизменяемость, замораживайте каждый уровень или работайте с новыми копиями. `Map` и `Set` не сериализуются в JSON автоматически — преобразуйте их в массив пар или значений.',
                },
              ],
            },
            {
              id: 'js-l4-s5',
              title: 'Практика: обратный объект',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите функцию `invert(obj)`, которая возвращает новый объект с обратными парами «значение → ключ». Используйте `Object.entries` и `Object.fromEntries`, не меняйте исходный объект.',
                starterCode: 'function invert(obj) {\n  // ваш код\n}',
                placeholder: 'Дополните функцию...',
                mustInclude: [
                  {
                    pattern: 'Object\\.entries\\s*\\(\\s*\\w+\\s*\\)',
                    message: 'Получите пары через Object.entries(obj).',
                  },
                  {
                    pattern: 'map\\s*\\(',
                    message: 'Преобразуйте пары через map, поменяв ключ и значение местами.',
                  },
                  {
                    pattern: 'Object\\.fromEntries\\s*\\(',
                    message: 'Соберите новый объект через Object.fromEntries.',
                  },
                  {
                    pattern: 'return\\s+',
                    message: 'Верните новый объект из функции.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'for\\s*\\([^)]*\\bin\\b',
                    message: 'Не перебирайте for...in: он захватывает унаследованные перечисляемые свойства.',
                  },
                  {
                    pattern: 'Object\\.assign\\s*\\(\\s*obj\\b',
                    message: 'Не мутируйте obj через Object.assign.',
                  },
                ],
                explanation: 'Рабочее решение: `return Object.fromEntries(Object.entries(obj).map(([key, value]) => [value, key]))`. Один проход, исходный объект не меняется. Дубликаты значений перезапишутся — победит последний ключ; значения-объекты станут строкой `\'[object Object]\'`; symbol-ключи `Object.entries` не вернёт. Для таких случаев стройте `Map` и проверяйте коллизии явно.',
              },
            },
          ],
        },
        {
          id: 'js-l5',
          title: 'Строки, числа, даты',
          minutes: 30,
          steps: [
            {
              id: 'js-l5-s1',
              title: 'Шаблонные строки и методы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Строка в JavaScript неизменяема: любой метод возвращает новую строку, а исходная остаётся прежней. Шаблонные строки задаются обратными кавычками и поддерживают интерполяцию `${выражение}`, переносы строк и тегированные шаблоны. Тег — функция, которая получает массив литеральных частей и значения; так работает `String.raw`. Длина `str.length` считается в UTF-16 code units: эмодзи занимают две единицы, а некоторые графемные кластеры — ещё больше. Для пользовательской длины нужен `Intl.Segmenter` или библиотека. `slice(start, end)` принимает отрицательные индексы, `substring` меняет местами аргументы и отрицательные значения трактует как 0, а `substr` устарел. `replace` заменяет только первое совпадение, `replaceAll` — все; первым аргументом может быть строка или регулярное выражение, вторым — строка или функция. `split` и `join` режут и собирают, `includes`, `startsWith`, `endsWith` проверяют подстроку, `indexOf` даёт позицию или `-1`, `trim` убирает пробелы по краям, `padStart` и `padEnd` выравнивают, `repeat` повторяет. `toUpperCase` и `toLowerCase` используют Unicode-регистр по умолчанию, а `toLocaleUpperCase` учитывает локаль. `localeCompare` корректно сравнивает строки с диакритикой; перед сравнением иногда нужна нормализация `normalize(\'NFC\')`.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Шаблоны и основные методы строк',
                  code: 'const name = \'Аня\';\nconst price = 1990;\nconst text = `Товар: ${name}\nЦена: ${price.toLocaleString(\'ru-RU\')} ₽`;\nconsole.log(text);\n\nconst raw = String.raw`C:\\temp\\new`; // C:\\temp\\new\n\nconst s = \'  JavaScript  \';\nconsole.log(s.trim());                 // \'JavaScript\'\nconsole.log(s.trim().slice(0, 4));     // \'Java\'\nconsole.log(s.trim().replace(\'Java\', \'Type\')); // \'TypeScript\'\nconsole.log(\'a-b-c\'.split(\'-\').join(\'+\')); // \'a+b+c\'\nconsole.log(\'42\'.padStart(5, \'0\'));    // \'00042\'\nconsole.log(\'x\'.repeat(3));            // \'xxx\'\nconsole.log(\'Строка\'.at(-1));          // \'а\'\nconsole.log(\'ёлка\'.localeCompare(\'елка\', \'ru\')); // порядок по локали\n\nconst parts = \'2024-05-01\'.split(\'-\');\nconst [year, month, day] = parts;\nconsole.log(year, month, day); // 2024 05 01',
                },
                {
                  type: 'list',
                  items: [
                    '`replace(\'a\', \'b\')` меняет только первое вхождение; для всех нужен `replaceAll` или регулярное выражение с флагом `g`.',
                    '`str[0]` читает символ, но не даёт отрицательных индексов и не работает для эмодзи; используйте `at(-1)` и понимайте про UTF-16.',
                    'Сравнение `\'Ёлка\' === \'елка\'` даёт `false`: нужны нормализация и `localeCompare`.',
                  ],
                },
              ],
            },
            {
              id: 'js-l5-s2',
              title: 'Числа и точность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В JavaScript все числа — 64-битные double по IEEE 754, отдельного целочисленного типа нет. Безопасные целые лежат в диапазоне ±(2^53 − 1); за его пределами `Number.isSafeInteger` даёт `false`, а сложение может «терять» единицы. Дробные числа хранятся в двоичной системе, поэтому `0.1 + 0.2` равно `0.30000000000000004`, и сравнение с `0.3` через `===` ложно. Для сравнения с допуском берут `Math.abs(a - b) < Number.EPSILON` (или свой порог), а для денег считают в целых копейках или центах. `toFixed(n)` возвращает строку и округляет по двоичному представлению: `(2.55).toFixed(1)` может дать `\'2.5\'`, а не `\'2.6\'`; для финансового округления нужна дисциплина или `Intl.NumberFormat`. `Number(\'\')` равно 0, `Number(\'12px\')` — `NaN`. `parseInt` читает целое до первого недопустимого символа: `parseInt(\'12px\')` равно 12. Всегда передавайте основание `parseInt(x, 10)`. `parseFloat(\'3.14abc\')` равно 3.14. Глобальный `isNaN` сначала приводит аргумент к числу, поэтому `isNaN(\'abc\')` истинно, а `Number.isNaN(\'abc\')` ложно; используйте последний. `BigInt` (`10n`) хранит произвольные целые, но не смешивается с `Number`. `Intl.NumberFormat` форматирует числа по локали: валюта, проценты, единицы, компактная запись.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Точность, разбор строк и форматирование',
                  code: 'console.log(0.1 + 0.2);                 // 0.30000000000000004\nconsole.log(0.1 + 0.2 === 0.3);         // false\nconsole.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON); // true\n\nconsole.log((2.55).toFixed(1));         // \'2.5\' (двоичное представление)\nconsole.log(Number(\'12px\'));            // NaN\nconsole.log(parseInt(\'12px\', 10));      // 12\nconsole.log(parseInt(\'0x10\', 16));      // 16\nconsole.log(Number.isNaN(\'abc\'));       // false\nconsole.log(isNaN(\'abc\'));              // true\n\nconst price = 1234567.891;\nconst rub = new Intl.NumberFormat(\'ru-RU\', {\n  style: \'currency\', currency: \'RUB\',\n}).format(price);\nconsole.log(rub); // 1 234 567,89 ₽\n\nconst compact = new Intl.NumberFormat(\'ru-RU\', {\n  notation: \'compact\', maximumFractionDigits: 1,\n}).format(1234567);\nconsole.log(compact); // 1,2 млн\n\nconst big = 9007199254740993n; // BigInt\nconsole.log(big + 1n);',
                },
                {
                  type: 'note',
                  text: 'Никогда не храните деньги в `float` и не сравнивайте их через `===`: копите копейки в целых числах, а форматируйте на границе отображения. И не полагайтесь на `toFixed` как на бухгалтерское округление — он работает с двоичным представлением и округляет не так, как ждёт человек.',
                },
              ],
            },
            {
              id: 'js-l5-s3',
              title: 'Проверка: точность вычисления',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Какое число вернёт выражение `Number((0.1 + 0.2).toFixed(1))`?',
                correct: 0.3,
                tolerance: 0.0001,
                placeholder: 'Число',
                explanation: '`0.1 + 0.2` даёт `0.30000000000000004`; `toFixed(1)` округляет до строки `\'0.3\'`, а `Number` превращает её обратно в `0.3`. Прямое сравнение `0.1 + 0.2 === 0.3` при этом ложно. Помните, что `toFixed` возвращает строку, а не число, и округляет по двоичному представлению: для денег надёжнее целые копейки.',
              },
            },
            {
              id: 'js-l5-s4',
              title: 'Даты, часовые пояса и Temporal',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`Date` внутри хранит один timestamp — миллисекунды с 1 января 1970 года UTC. Конструктор `new Date()` берёт текущий момент, `new Date(ms)` — момент по timestamp, `new Date(2024, 0, 15)` — локальную дату (месяцы считаются с нуля!), `new Date(\'2024-01-15\')` — дату без времени, которую стандарт трактует как UTC, а `new Date(\'2024-01-15T10:00\')` без смещения — как локальное время. Строки не в формате ISO парсить нельзя: результат зависит от движка. Геттеры `getFullYear`, `getMonth`, `getDate` возвращают локальные значения, а `getUTCFullYear` и остальные UTC-геттеры — всемирное время. Объект `Date` изменяем: `setFullYear` и `setMonth` меняют его на месте, а `setMonth(12)` перекатывает год. Арифметика — через миллисекунды: `new Date(date.getTime() + 24 * 60 * 60 * 1000)`, но «плюс месяц» так не считается, потому что месяцы разной длины; для календарных операций нужна библиотека или `Temporal`. `toISOString()` всегда даёт UTC и бросает `RangeError` на невалидном `Date`; `toLocaleString` и `Intl.DateTimeFormat` учитывают локаль и часовой пояс. Переходы на летнее время создают несуществующие и повторяющиеся локальные времена: храните момент в UTC, а зону показывайте при форматировании. `Temporal` — новый API с явной зоной: `Instant` (момент), `ZonedDateTime` (момент и зона), `PlainDate` и `PlainTime` (без зоны), `Duration`. Объекты неизменяемы, но поддержка ещё не повсеместна — проверяйте наличие или берите полифилл.',
                },
                {
                  type: 'table',
                  head: [
                    'Задача',
                    'Инструмент',
                    'Подводный камень',
                  ],
                  rows: [
                    [
                      'Дата из ISO',
                      '`new Date(\'2024-01-15T10:00:00Z\')`',
                      'Без `Z` или смещения строка станет локальной',
                    ],
                    [
                      'Показ в зоне',
                      '`Intl.DateTimeFormat`',
                      'Зона задаётся опцией `timeZone`',
                    ],
                    [
                      'Календарный месяц',
                      '`Temporal` или библиотека',
                      '`setMonth` перекатывает даты и зависит от зоны',
                    ],
                    [
                      'Сериализация',
                      '`toISOString()`',
                      'Всегда UTC; локальное смещение теряется',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Конструкторы, UTC и форматирование',
                  code: 'const date = new Date(\'2024-01-15T10:00:00Z\');\nconsole.log(date.toISOString()); // 2024-01-15T10:00:00.000Z\nconsole.log(date.getUTCFullYear(), date.getUTCMonth()); // 2024 0\n\nconst local = new Date(2024, 0, 15, 12, 30);\nconsole.log(local.getFullYear(), local.getMonth() + 1, local.getDate());\n\nconst fmt = new Intl.DateTimeFormat(\'ru-RU\', {\n  dateStyle: \'long\', timeStyle: \'short\', timeZone: \'Europe/Moscow\',\n});\nconsole.log(fmt.format(date));\n\nconsole.log(Number.isNaN(new Date(\'not-a-date\').getTime())); // true',
                },
                {
                  type: 'note',
                  text: 'Месяцы в `Date` начинаются с нуля, а дни — с единицы: `getMonth() === 0` — это январь. `new Date(\'2024-02-30\')` не бросает ошибку, а перекатывается на март; проверяйте дату через `getTime()` и `Number.isNaN`. И не мутируйте дату, которую передали в функцию: клонируйте `new Date(date)`.',
                },

                {
                  "type": "runtime",
                  "runtime": {
                    "language": "typescript",
                    "task": "Реализуйте groupBy(items, key): объект, где значения сгруппированы по строковому полю key.",
                    "starterCode": "function groupBy<T extends Record<string, unknown>>(items: T[], key: keyof T): Record<string, T[]> {\n  // ...\n}\n",
                    "solution": "function groupBy<T extends Record<string, unknown>>(items: T[], key: keyof T): Record<string, T[]> {\n  const out: Record<string, T[]> = {};\n  for (const item of items) {\n    const group = String(item[key]);\n    (out[group] ??= []).push(item);\n  }\n  return out;\n}\n",
                    "functionName": "groupBy",
                    "tests": [
                      {
                        "name": "по типу",
                        "args": [
                          [
                            {
                              "type": "a",
                              "n": 1
                            },
                            {
                              "type": "b",
                              "n": 2
                            },
                            {
                              "type": "a",
                              "n": 3
                            }
                          ],
                          "type"
                        ],
                        "expected": {
                          "a": [
                            {
                              "type": "a",
                              "n": 1
                            },
                            {
                              "type": "a",
                              "n": 3
                            }
                          ],
                          "b": [
                            {
                              "type": "b",
                              "n": 2
                            }
                          ]
                        }
                      }
                    ],
                    "hint": "Используйте объект-аккумулятор.",
                    "forbidden": []
                  }
                }
              ],
            },
            {
              id: 'js-l5-s5',
              title: 'Проверка: термины строк, чисел и дат',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски терминами из урока.',
                text: 'В шаблонной строке значение подставляется через ____. Метод ____ возвращает новую строку без пробелов по краям. Числа `0.1 + 0.2` и `0.3` не равны из-за двоичного формата ____, поэтому сравнение делают с допуском `Number.EPSILON`. Для вывода суммы в валюте используют `Intl.____`.',
                blanks: [
                  {
                    accepted: [
                      '${}',
                      '${ }',
                      '${выражение}',
                      'интерполяцию',
                      'интерполяция',
                      'шаблонную интерполяцию',
                    ],
                    hint: 'фигурные скобки с долларом',
                  },
                  {
                    accepted: [
                      'trim',
                      'trim()',
                      'trim( )',
                    ],
                    hint: 'обрезка пробелов',
                  },
                  {
                    accepted: [
                      'IEEE 754',
                      'IEEE754',
                      'ieee 754',
                      'плавающей запятой',
                      'плавающей точки',
                    ],
                    hint: 'стандарт двоичных чисел',
                  },
                  {
                    accepted: [
                      'NumberFormat',
                      'NumberFormat()',
                    ],
                    hint: 'формат чисел по локали',
                  },
                ],
                explanation: 'Интерполяция записывается как `${выражение}`. `trim()` убирает пробелы по краям. `0.1` и `0.2` не представимы точно в IEEE 754, поэтому сумма не равна `0.3`; сравнивают с `Number.EPSILON`. `Intl.NumberFormat` форматирует валюту, проценты и компактные числа с учётом локали.',
              },
            },
          ],
        },
        {
          id: 'js-l6',
          title: 'Методы массивов',
          minutes: 30,
          steps: [
            {
              id: 'js-l6-s1',
              title: 'map, filter, reduce и поиск',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Методы массива принимают колбэк `(element, index, array)` и не меняют исходный массив (кроме `sort`, `reverse`, `splice` и мутирующих добавлений). `map` возвращает новый массив той же длины; `forEach` перебирает, возвращает `undefined` и не прерывается. `filter` оставляет элементы с truthy-результатом; `find` возвращает первый подходящий элемент или `undefined`, `findIndex` — индекс или `-1`. `some` возвращает `true`, если хотя бы один элемент подошёл, `every` — если подошли все; оба останавливаются на первом решающем элементе. На пустом массиве `some` даёт `false`, `every` — `true` (вакуумная истина), `find` — `undefined`. `reduce` сворачивает массив в одно значение: `arr.reduce((acc, item, index, array) => next, initial)`. Без начального значения первый элемент становится аккумулятором, а пустой массив бросает `TypeError`; с начальным пустой массив безопасно возвращает начальное значение. Колбэк должен быть чистым: побочные эффекты внутри `map` или `filter` делают код непредсказуемым. Не используйте `map` ради побочных эффектов и `forEach` ради результата.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Пять методов на одном массиве',
                  code: 'const users = [\n  { name: \'Аня\', age: 30, active: true },\n  { name: \'Борис\', age: 17, active: false },\n  { name: \'Вера\', age: 25, active: true },\n];\n\nconst names = users.map((user) => user.name);\nconst adults = users.filter((user) => user.age >= 18);\nconst total = users.reduce((sum, user) => sum + user.age, 0);\nconst anyMinor = users.some((user) => user.age < 18);\nconst allActive = users.every((user) => user.active);\nconst vera = users.find((user) => user.name === \'Вера\');\nconsole.log(names, total, anyMinor, allActive, vera?.age);\n\nconst byStatus = users.reduce((acc, user) => {\n  const key = user.active ? \'active\' : \'inactive\';\n  (acc[key] ??= []).push(user.name);\n  return acc;\n}, {});\nconsole.log(byStatus); // { active: [\'Аня\', \'Вера\'], inactive: [\'Борис\'] }',
                },
                {
                  type: 'table',
                  head: [
                    'Метод',
                    'Что возвращает',
                    'Когда останавливается',
                  ],
                  rows: [
                    [
                      '`map`',
                      'Новый массив той же длины',
                      'Никогда, проходит все элементы',
                    ],
                    [
                      '`filter`',
                      'Новый массив подходящих',
                      'Никогда',
                    ],
                    [
                      '`find`',
                      'Первый элемент или `undefined`',
                      'На первом совпадении',
                    ],
                    [
                      '`some`',
                      '`true` или `false`',
                      'На первом `true`',
                    ],
                    [
                      '`every`',
                      '`true` или `false`',
                      'На первом `false`',
                    ],
                    [
                      '`reduce`',
                      'Одно значение',
                      'Никогда',
                    ],
                  ],
                },
              ],
            },
            {
              id: 'js-l6-s2',
              title: 'sort, flat и мутабельность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`sort` сортирует массив на месте и возвращает тот же массив. По умолчанию элементы приводятся к строкам и сравниваются лексикографически, поэтому `[10, 1, 21, 2].sort()` даёт `[1, 10, 2, 21]`, а не числовой порядок. Для чисел нужен компаратор `(a, b) => a - b`; для строк — `a.localeCompare(b, \'ru\')`. Сортировка стабильна с ES2019: элементы, которые компаратор считает равными, сохраняют относительный порядок. `reverse` тоже мутирует. `push` и `pop` работают с концом, `shift` и `unshift` — с началом (дорого, потому что сдвигают индексы), `splice(start, deleteCount, ...items)` вырезает и вставляет, `fill` заполняет, `copyWithin` копирует внутри массива. Все они меняют исходный массив. Возвращают копию `slice`, `concat`, `map`, `filter`, `flat`, `flatMap`, а с ES2023 — `toSorted`, `toReversed`, `toSpliced`, `with`. `flat(depth)` разворачивает вложенные массивы на заданную глубину (по умолчанию 1, `Infinity` — полностью), `flatMap` сначала применяет функцию, потом разворачивает на один уровень; для большей глубины используйте `map(...).flat(n)`. Цепочки методов читаемы, но каждый шаг создаёт промежуточный массив: на больших данных это заметно по памяти и времени.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Сортировка, копирование и разворачивание',
                  code: 'const nums = [10, 1, 21, 2];\nnums.sort();                 // [1, 10, 2, 21] — как строки\nconsole.log(nums);\n\nconst numbers = [10, 1, 21, 2];\nnumbers.sort((a, b) => a - b); // [1, 2, 10, 21]\nconsole.log(numbers);\n\nconst words = [\'ёлка\', \'яблоко\', \'арбуз\'];\nconst sortedWords = [...words].sort((a, b) => a.localeCompare(b, \'ru\'));\nconsole.log(sortedWords, words); // words не изменён\n\nconst nested = [1, [2, [3, [4]]]];\nconsole.log(nested.flat());        // [1, 2, [3, [4]]]\nconsole.log(nested.flat(Infinity)); // [1, 2, 3, 4]\n\nconst pairs = [\'a\', \'b\'];\nconsole.log(pairs.flatMap((x) => [x, x.toUpperCase()])); // [\'a\',\'A\',\'b\',\'B\']\n\nconst copy = numbers.toSorted((a, b) => b - a);\nconsole.log(copy, numbers); // [21, 10, 2, 1] и исходный [1, 2, 10, 21]',
                },
                {
                  type: 'note',
                  text: 'Главная ошибка новичка — `sort()` без компаратора на числах. Вторая — мутировать массив, который пришёл из пропсов, стора или кэша: React и другие системы сравнивают ссылки, поэтому мутация может не вызвать перерисовку, зато испортит данные у всех потребителей.',
                },
              ],
            },
            {
              id: 'js-l6-s3',
              title: 'Проверка: поведение sort',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Дан массив `const nums = [10, 1, 21, 2]`. Что вернёт `nums.sort()` и что произойдёт с `nums`?',
                options: [
                  {
                    id: 'a',
                    text: 'Отсортирует по возрастанию чисел: `[1, 2, 10, 21]`, исходный массив изменится',
                  },
                  {
                    id: 'b',
                    text: 'Отсортирует как строки: `[1, 10, 2, 21]`, исходный массив изменится',
                  },
                  {
                    id: 'c',
                    text: 'Вернёт новый массив `[1, 10, 2, 21]`, исходный не изменится',
                  },
                  {
                    id: 'd',
                    text: 'Бросит `TypeError`, потому что не передан компаратор',
                  },
                ],
                correct: [
                  'b',
                ],
                explanation: 'Без компаратора `sort` приводит элементы к строкам и сравнивает лексикографически: `\'10\'` идёт перед `\'2\'`, потому что `\'1\' < \'2\'`. Метод мутирует массив и возвращает ссылку на него же, поэтому `nums` и результат — один объект. Для чисел нужен `(a, b) => a - b`, а для копии — `toSorted` или `slice().sort()`. `TypeError` не будет: компаратор необязателен.',
              },
            },
            {
              id: 'js-l6-s4',
              title: 'Цепочки, иммутабельность и цена',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Функциональная цепочка собирается из чистых шагов: `filter` отбирает, `map` преобразует, `reduce` сворачивает. Читаемость важнее краткости: длинную цепочку лучше разбить на переменные. Каждый промежуточный массив — это память и проход; для больших коллекций объединение `filter().map()` в один `reduce` уменьшает число проходов, но ухудшает читаемость, поэтому оптимизируйте по измерению, а не по интуиции. Ранний выход дают `find`, `some` и `every`, а `map`, `filter` и `forEach` проходят всё. Иммутабельность — это не запрет на изменения, а правило: не меняйте входные данные, возвращайте новые. `slice()` перед `sort()` — дешёвый способ не испортить исходный массив; `toSorted` делает то же явнее. Вложенные обновления делайте через spread на каждом уровне или `structuredClone` для полной копии. Разреженные массивы (`[1, , 3]`) ведут себя по-разному: `map` сохраняет дыры, `filter` и `forEach` их пропускают, `for...of` подставляет `undefined`.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  caption: 'Цепочка, один проход и копия перед сортировкой',
                  code: 'const orders = [\n  { id: 1, total: 1200, paid: true },\n  { id: 2, total: 800, paid: false },\n  { id: 3, total: 1500, paid: true },\n];\n\nconst paidTotal = orders\n  .filter((order) => order.paid)\n  .map((order) => order.total)\n  .reduce((sum, total) => sum + total, 0);\nconsole.log(paidTotal); // 2700\n\n// один проход вместо двух\nconst onePass = orders.reduce(\n  (sum, order) => (order.paid ? sum + order.total : sum),\n  0,\n);\n\nconst firstExpensive = orders.find((order) => order.total > 1000);\nconst hasUnpaid = orders.some((order) => !order.paid);\n\nconst sorted = orders.toSorted((a, b) => b.total - a.total);\nconsole.log(onePass, firstExpensive?.id, hasUnpaid);\nconsole.log(sorted.map((order) => order.id)); // [3, 1, 2]\nconsole.log(orders.map((order) => order.id)); // [1, 2, 3] — исходный порядок',
                },
                {
                  type: 'list',
                  items: [
                    '`map` и `filter` создают два массива; если данных миллионы, это заметно. Начните с читаемости, измерьте и только потом объединяйте проходы.',
                    '`toSorted`, `toReversed`, `toSpliced`, `with` появились в ES2023; в старых средах используйте `slice()` и `sort()`.',
                    'Мутация общего массива ломает мемоизацию и сравнение по ссылке: React, Vue и кэши ожидают новый объект при изменении.',
                    '`for...of` поддерживает `break` и `continue`, а `forEach` — нет; для раннего выхода выбирайте `find`, `some` или цикл.',
                  ],
                },
              ],
            },
            {
              id: 'js-l6-s5',
              title: 'Проверка: что метод делает с массивом',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, что каждый метод делает с исходным массивом.',
                columns: [
                  'Мутирует исходный',
                  'Возвращает новый массив',
                  'Возвращает одно значение',
                ],
                rows: [
                  {
                    label: '`push(x)`',
                    correct: [
                      'Мутирует исходный',
                    ],
                  },
                  {
                    label: '`map(fn)`',
                    correct: [
                      'Возвращает новый массив',
                    ],
                  },
                  {
                    label: '`filter(fn)`',
                    correct: [
                      'Возвращает новый массив',
                    ],
                  },
                  {
                    label: '`reduce(fn, 0)`',
                    correct: [
                      'Возвращает одно значение',
                    ],
                  },
                  {
                    label: '`find(fn)`',
                    correct: [
                      'Возвращает одно значение',
                    ],
                  },
                  {
                    label: '`sort(cmp)`',
                    correct: [
                      'Мутирует исходный',
                    ],
                  },
                  {
                    label: '`toSorted(cmp)`',
                    correct: [
                      'Возвращает новый массив',
                    ],
                  },
                  {
                    label: '`flat()`',
                    correct: [
                      'Возвращает новый массив',
                    ],
                  },
                  {
                    label: '`reverse()`',
                    correct: [
                      'Мутирует исходный',
                    ],
                  },
                  {
                    label: '`slice(1, 3)`',
                    correct: [
                      'Возвращает новый массив',
                    ],
                  },
                  {
                    label: '`some(fn)`',
                    correct: [
                      'Возвращает одно значение',
                    ],
                  },
                ],
                explanation: '`push`, `sort` и `reverse` меняют исходный массив; `sort` и `reverse` ещё и возвращают ссылку на него же, поэтому цепочка `arr.sort().map(...)` работает, но данные уже изменены. `map`, `filter`, `toSorted`, `flat` и `slice` возвращают новый массив, не трогая исходный. `reduce`, `find` и `some` возвращают одно значение: аккумулятор, элемент или boolean. `splice` — отдельный случай: он мутирует массив и возвращает массив удалённых элементов.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'js-m3',
      title: 'Асинхронность и браузер',
      lessons: [
        {
          id: 'js-l7',
          title: 'Event loop и промисы',
          minutes: 45,
          steps: [
            {
              id: 'js-l7-s1',
              title: 'Стек вызовов, очередь задач и event loop',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'JavaScript в браузере однопоточный: в каждый момент выполняется только одна функция, и она доводится до конца — вытеснить её извне нельзя. Текущие вызовы лежат в стеке, а всё, что требует времени (таймеры, сеть, обработчики событий), выполняет окружение и складывает результат в одну из очередей. Event loop забирает макрозадачу, выполняет её до конца, затем опустошает очередь микрозадач, при необходимости отдаёт кадр на отрисовку и берёт следующую макрозадачу. Поэтому `setTimeout(fn, 0)` не срабатывает «сразу»: сначала отработает весь синхронный код, потом микрозадачи, и только затем таймер. `await` — тоже точка выхода: продолжение async-функции ставится в очередь микрозадач. Тяжёлый синхронный цикл блокирует и таймеры, и ввод, и отрисовку, даже если рядом «крутится» промис.',
                },
                {
                  type: 'list',
                  items: [
                    'Стек: синхронные вызовы; сообщение `Maximum call stack size exceeded` — признак бесконечной рекурсии, а не медленной сети.',
                    'Макрозадачи: `setTimeout`, `setInterval`, сетевые события, клики, сообщения из `postMessage`.',
                    'Микрозадачи: колбэки `then/catch/finally`, `queueMicrotask`, `MutationObserver`; выполняются после текущей задачи и до следующей.',
                    'Порядок одного витка: синхронный код → все микрозадачи → отрисовка → следующая макрозадача; поэтому `Promise.then` обгоняет `setTimeout`.',
                    'Очередь микрозадач опустошается полностью: если микрозадача создаёт новую, та тоже выполнится до отрисовки.',
                    '`requestAnimationFrame` планируется перед отрисовкой — это отдельный механизм, его не стоит смешивать с `setTimeout`.',
                  ],
                },
                {
                  type: 'mermaid',
                  code: 'flowchart TD\n  A[Синхронный код] --> B[Стек пуст]\n  B --> C[Взять макрозадачу]\n  C --> D[Выполнить до конца]\n  D --> E[Опустошить микрозадачи]\n  E --> F[Отрисовка, если нужна]\n  F --> B',
                  caption: 'Один виток event loop: задача, микрозадачи, отрисовка',
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка — думать, что `setTimeout` гарантирует точную задержку. Браузер округляет и ограничивает вложенные таймеры (после пяти уровней вложенности минимальная задержка — 4 мс), а занятый поток вообще откладывает вызов. Второе: бесконечная цепочка микрозадач (`Promise.resolve().then(loop)`) не даёт браузеру перерисовать страницу — вкладка «висит». И третье: `await` не останавливает весь JavaScript, а только текущую функцию; остальные обработчики продолжают работать. Проверить порядок можно в DevTools: журнал консоли и вкладка Performance покажут, какие задачи заняли поток.',
                },
              ],
            },
            {
              id: 'js-l7-s2',
              title: 'Promise: состояния и цепочки then/catch/finally',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Promise — объект-обёртка над будущим результатом. У него три состояния: `pending`, `fulfilled`, `rejected`; переход происходит один раз, вернуться в `pending` нельзя. Исполнитель (executor) в `new Promise` вызывается синхронно; `resolve` и `reject` можно вызвать только один раз, повторные вызовы игнорируются. Если в исполнителе выбросить исключение, промис станет отклонённым. `then` возвращает новый промис и не меняет исходный; значение, возвращённое колбэком, становится результатом следующего звена, а возвращённый промис «усыновляется». `catch` — это `then(undefined, handler)`: он ловит ошибки предыдущих звеньев, но не свои собственные. `finally` выполняет очистку и пропускает результат дальше, не подменяя его.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const load = (ok) => new Promise((resolve, reject) => {\n  setTimeout(() => ok ? resolve({ id: 1 }) : reject(new Error(\'нет сети\')), 100);\n});\n\nload(true)\n  .then(user => {\n    console.log(user.id);        // 1\n    return user.id * 10;         // 10 — результат следующего then\n  })\n  .then(id => console.log(id))\n  .catch(err => console.error(err.message))\n  .finally(() => console.log(\'готово\'));',
                  caption: 'Возвращайте значение из then, иначе следующее звено получит undefined',
                },
                {
                  type: 'table',
                  head: [
                    'Метод или состояние',
                    'Что делает',
                    'Частая ошибка',
                  ],
                  rows: [
                    [
                      '`then`',
                      'Возвращает новый промис; результат колбэка идёт дальше',
                      'Забыть `return`, и следующее звено получит `undefined`',
                    ],
                    [
                      '`catch`',
                      'Ловит отклонение предыдущих звеньев',
                      'Ставить `catch` только в конце: ошибки после него уже не ловятся',
                    ],
                    [
                      '`finally`',
                      'Выполняется и при успехе, и при ошибке; пропускает результат',
                      'Ждать, что `finally` изменит значение: оно проходит насквозь',
                    ],
                    [
                      '`Promise.resolve` / `reject`',
                      'Создают уже завершённый промис',
                      'Забыть, что `reject` без обработки даёт `unhandledrejection`',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Три типичные ошибки. `new Promise(async (resolve) => ...)` — антипаттерн: исключения внутри async-исполнителя не отклоняют внешний промис. `catch`, который только пишет в консоль и возвращает `undefined`, превращает ошибку в успех — вызывающий код не узнает о проблеме. И `unhandledrejection`: если промис никто не обработал, браузер сообщает об этом, а в Node процесс может завершиться. Промис не отменяет работу: `reject` лишь сообщает, что результат больше не нужен, запрос продолжает идти.',
                },
              ],
            },
            {
              id: 'js-l7-s3',
              title: 'Проверка: микро- и макрозадачи',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о порядке выполнения и очередях верны? Выберите все подходящие.',
                options: [
                  {
                    id: 'a',
                    text: 'Синхронный код текущей задачи выполняется до любых микрозадач и макрозадач.',
                  },
                  {
                    id: 'b',
                    text: 'Колбэки `Promise.then` и `queueMicrotask` попадают в очередь микрозадач.',
                  },
                  {
                    id: 'c',
                    text: '`setTimeout(fn, 0)` выполнится раньше, чем `Promise.resolve().then(fn)`.',
                  },
                  {
                    id: 'd',
                    text: 'Перед следующей макрозадачей очередь микрозадач опустошается полностью.',
                  },
                  {
                    id: 'e',
                    text: '`await` блокирует весь поток до завершения промиса.',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'd',
                ],
                explanation: 'Сначала выполняется синхронный код, затем все микрозадачи (промисы, queueMicrotask), затем браузер может отрисовать кадр, и только потом берётся следующая макрозадача, например setTimeout. Поэтому setTimeout(..., 0) проигрывает промисам. `await` не блокирует поток: функция приостанавливается, а управление возвращается event loop.',
              },
            },
            {
              id: 'js-l7-s4',
              title: 'Promise.all, allSettled, race и any',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Комбинаторы принимают итерируемое из промисов и возвращают новый промис. `Promise.all` ждёт все и отклоняется при первом же отказе, причём остальные операции не отменяются. `Promise.allSettled` ждёт все и всегда возвращает массив объектов `{status, value}` или `{status, reason}`; он пригодится, когда часть данных необязательна. `Promise.race` отдаёт результат первого завершившегося промиса — и успех, и ошибку. `Promise.any` ждёт первый успешный и игнорирует отказы, а если упали все — отклоняется `AggregateError` со списком ошибок. Порядок результатов у `all` и `allSettled` совпадает с порядком входных промисов, а не с порядком завершения.',
                },
                {
                  type: 'table',
                  head: [
                    'Метод',
                    'Успех',
                    'Отказ',
                    'Когда брать',
                  ],
                  rows: [
                    [
                      '`Promise.all`',
                      'Массив значений в порядке входа',
                      'Первый же `reject`',
                      'Нужны все результаты и ошибка любого критична',
                    ],
                    [
                      '`Promise.allSettled`',
                      'Массив `{status, value/reason}`',
                      'Не отклоняется из-за входных промисов',
                      'Часть запросов может упасть, нужен отчёт по всем',
                    ],
                    [
                      '`Promise.race`',
                      'Первый завершившийся',
                      'Если первым завершился отказом',
                      'Таймаут или гонка альтернатив',
                    ],
                    [
                      '`Promise.any`',
                      'Первый успешный',
                      '`AggregateError`, если упали все',
                      'Несколько зеркал, достаточно одного ответа',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const [user, posts] = await Promise.all([\n  fetch(\'/api/user\').then(r => r.json()),\n  fetch(\'/api/posts\').then(r => r.json()),\n]);\n\nconst results = await Promise.allSettled([loadA(), loadB(), loadC()]);\nconst ok = results.filter(r => r.status === \'fulfilled\').map(r => r.value);\nconst failed = results.filter(r => r.status === \'rejected\').map(r => r.reason.message);',
                  caption: 'all — когда нужны все данные; allSettled — когда допустимы частичные результаты',
                },
                {
                  type: 'note',
                  text: 'Не используйте `Promise.all` для независимых необязательных запросов: один упавший обнулит весь результат, хотя остальные данные уже получены. `Promise.race` с таймаутом не отменяет исходный запрос — он лишь перестаёт ждать, а сеть продолжает работать; для настоящей отмены нужен `AbortController`. И не смешивайте `Promise.any` с `race`: `any` игнорирует отказы, а `race` — нет.',
                },
              ],
            },
            {
              id: 'js-l7-s5',
              title: 'Проверка: порядок вывода',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте строки в том порядке, в котором они выведутся в консоль.',
                items: [
                  'console.log(\'1\')',
                  'console.log(\'5\')',
                  'Promise.resolve().then(() => console.log(\'3\'))',
                  'queueMicrotask(() => console.log(\'4\'))',
                  'setTimeout(() => console.log(\'2\'), 0)',
                ],
                correct: [
                  'console.log(\'1\')',
                  'console.log(\'5\')',
                  'Promise.resolve().then(() => console.log(\'3\'))',
                  'queueMicrotask(() => console.log(\'4\'))',
                  'setTimeout(() => console.log(\'2\'), 0)',
                ],
                explanation: 'Сначала синхронные 1 и 5. Затем event loop опустошает микрозадачи в порядке постановки: сначала then, затем queueMicrotask — 3 и 4. Макрозадача setTimeout выполнится последней, уже после возможной отрисовки, поэтому 2. Задержка 0 не делает таймер микрозадачей.',
              },
            },
          ],
        },
        {
          id: 'js-l8',
          title: 'async/await и ошибки',
          minutes: 50,
          steps: [
            {
              id: 'js-l8-s1',
              title: 'async/await: как он работает',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`async function` всегда возвращает промис: обычное значение оборачивается в успешно завершённый, а выброшенное исключение становится отказом. Внутри такой функции можно использовать `await`: он дожидается промиса, при успехе возвращает его значение, при отказе выбрасывает исключение в точке `await`. Важно: `await` приостанавливает только текущую функцию, а не весь поток. Пока она ждёт, event loop обслуживает другие задачи. До первого `await` тело функции выполняется синхронно. `await` над не-промисом тоже работает: значение оборачивается через `Promise.resolve`, но всё равно даёт микрозадачу. В модулях доступен top-level `await`, в обычных скриптах его нет.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'async function loadUser(id) {\n  const res = await fetch(`/api/users/${id}`);\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  return res.json();          // возвращается промис, async его «дожидается»\n}\n\nloadUser(7).then(user => console.log(user.name));',
                  caption: 'await разворачивает промис; return внутри async тоже создаёт промис',
                },
                {
                  type: 'list',
                  items: [
                    '`async` можно ставить на функцию, метод класса, объектный метод и стрелку: `const f = async () => ...`.',
                    '`await` допустим только внутри `async`-функции или на верхнем уровне ES-модуля.',
                    '`return await promise` внутри `try` нужен, если вы хотите поймать отказ именно этим `catch`; без `await` промис вернётся наружу и ошибка пройдёт мимо.',
                    'Ошибка в `async`-функции без `await`/`catch` становится необработанным отказом, а не синхронным исключением.',
                    'Последовательные `await` в цикле выполняют запросы по очереди; для параллельности сначала создайте промисы, потом ждите их вместе.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Частая ошибка — забыть `await`: тогда в переменной окажется промис, а не данные, и `user.name` будет `undefined`. Ещё одна — `array.forEach(async item => await save(item))`: `forEach` не ждёт колбэки, поэтому функция завершится раньше сохранения. Для последовательной обработки нужен `for...of` с `await`, для параллельной — `Promise.all`. И не смешивайте стили в одной цепочке без необходимости: `async/await` и `.then` совместимы, но читаемость падает.',
                },
              ],
            },
            {
              id: 'js-l8-s2',
              title: 'try/catch, finally и последовательность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ошибки в асинхронном коде ловятся обычным `try/catch`, если проблемный вызов стоит под `await`. Синхронный `throw`, отказ промиса и ошибка `JSON.parse` попадают в один `catch`. Блок `finally` подходит для очистки: снять индикатор загрузки, закрыть соединение, вернуть блокировку. Он выполняется и при успехе, и при ошибке, но его `return` или `throw` перекрывает исходный результат. Если нужно выполнить несколько независимых запросов, последовательные `await` дают суммарную задержку, а `Promise.all` — максимальную из задержек. Но параллельность увеличивает нагрузку: сотни одновременных запросов лучше ограничивать. При последовательном выполнении ошибка останавливает всю цепочку, при параллельном `Promise.all` сообщает только о первой, а остальные промисы всё равно завершаются.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: '// последовательно: 300 + 300 = ~600 мс\nconst user = await fetchUser();\nconst posts = await fetchPosts(user.id);\n\n// параллельно: ~300 мс, если запросы независимы\nconst [profile, settings] = await Promise.all([\n  fetchProfile(user.id),\n  fetchSettings(user.id),\n]);',
                  caption: 'Независимые запросы запускайте вместе, зависимые — по очереди',
                },
                {
                  type: 'table',
                  head: [
                    'Ситуация',
                    'Что выбрать',
                    'Почему',
                  ],
                  rows: [
                    [
                      'Нужны все данные, ошибка любого запроса критична',
                      '`Promise.all`',
                      'Отклонится сразу, но остальные запросы продолжат работу',
                    ],
                    [
                      'Часть запросов может упасть, нужны остальные',
                      '`Promise.allSettled`',
                      'Вернёт статус каждого, без общего отказа',
                    ],
                    [
                      'Второй запрос зависит от первого',
                      'Последовательные `await`',
                      'Параметры появляются только после ответа',
                    ],
                    [
                      'Нужно ограничить число одновременных запросов',
                      'Пул задач с лимитом',
                      '`Promise.all` запустит всё сразу',
                    ],
                    [
                      'Нужно сохранить порядок результатов',
                      '`Promise.all`',
                      'Порядок в массиве совпадает с порядком промисов, а не с порядком завершения',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: '`catch` без действий опасен: он превращает сбой в `undefined`, и выше по стеку никто не узнает о проблеме. Если ошибку нельзя обработать осмысленно, пробросьте её дальше (`throw err`) или оберните, сохранив причину: `throw new Error(\'Не удалось загрузить профиль\', { cause: err })`. `return` внутри `finally` перекрывает результат и может «съесть» ошибку. И не оборачивайте в `try` весь модуль: ловите там, где действительно можете восстановиться.',
                },
              ],
            },
            {
              id: 'js-l8-s3',
              title: 'Проверка: async/await и ошибки',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании async/await и обработки ошибок.',
                text: 'В `async`-функции `await` приостанавливает выполнение, пока промис не перейдёт в состояние ____, и возвращает его значение. Если промис отклонён, `await` выбрасывает исключение, поэтому его ловят блоком ____. Продолжение после `await` выполняется как ____, а не синхронно. Чтобы независимые запросы шли одновременно, используют `Promise.____`.',
                blanks: [
                  {
                    accepted: [
                      'fulfilled',
                      'выполнен',
                      'resolved',
                      'успех',
                    ],
                    hint: 'состояние промиса',
                  },
                  {
                    accepted: [
                      'catch',
                    ],
                    hint: 'блок обработки ошибок',
                  },
                  {
                    accepted: [
                      'микрозадача',
                      'microtask',
                    ],
                    hint: 'очередь event loop',
                  },
                  {
                    accepted: [
                      'all',
                    ],
                    hint: 'комбинатор',
                  },
                ],
                explanation: 'await возвращает значение fulfilled-промиса; reject превращается в throw и ловится catch. Продолжение ставится в очередь микрозадач, поэтому код после await не выполняется синхронно. Promise.all запускает независимые операции параллельно и ждёт все.',
              },
            },
            {
              id: 'js-l8-s4',
              title: 'AbortController, таймауты и типичные ошибки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сетевой запрос может зависнуть, поэтому ждать его бесконечно нельзя. `AbortController` даёт `signal`, который передают в `fetch`; вызов `controller.abort()` отклоняет промис с `DOMException` и именем `AbortError`. В современных браузерах есть `AbortSignal.timeout(ms)` — готовый сигнал, который сработает через заданное время. Важно различать отмену и таймаут: отмена — ваше решение, таймаут — истекшее ожидание; обрабатывать их можно по-разному. Отмена прекращает запрос, но не откатывает уже выполненные побочные эффекты на сервере. В `finally` полезно очищать таймер и снимать индикатор загрузки.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'async function fetchWithTimeout(url, timeoutMs = 5000) {\n  const controller = new AbortController();\n  const timer = setTimeout(() => controller.abort(), timeoutMs);\n  try {\n    const res = await fetch(url, { signal: controller.signal });\n    if (!res.ok) throw new Error(`HTTP ${res.status}`);\n    return await res.json();\n  } catch (err) {\n    if (err.name === \'AbortError\') throw new Error(\'Превышено время ожидания\');\n    throw err;\n  } finally {\n    clearTimeout(timer);\n  }\n}',
                  caption: 'Таймаут через AbortController: отменяем запрос и очищаем таймер',
                },
                {
                  type: 'list',
                  items: [
                    '`AbortSignal.timeout(ms)` короче, но не даёт отменить вручную; `AbortController` универсальнее.',
                    'Один контроллер может отменять группу запросов, если передать его сигнал во все.',
                    '`AbortError` — ожидаемая ситуация, а не баг: показывайте понятное сообщение, не логируйте как критическую ошибку.',
                    '`clearTimeout` в `finally` обязателен, иначе таймер сработает после успешного ответа.',
                    'Повторные попытки (retry) делайте с задержкой и ограничением числа, иначе получите шторм запросов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Типичные ошибки: проверять только `res.status === 500`, забывая про 404; читать тело дважды (`res.json()`, затем `res.text()`) — тело одноразовое; игнорировать отмену и показывать ошибку после ухода со страницы. Ещё одна ловушка — `fetch` не отклоняется на HTTP-ошибки: статус 500 для него успешный ответ, поэтому проверка `res.ok` обязательна.',
                },
              ],
            },
            {
              id: 'js-l8-s5',
              title: 'Практика: fetch с таймаутом',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `async`-функцию `fetchJson(url, timeoutMs)`, которая запрашивает JSON с таймаутом через `AbortController`, проверяет `response.ok`, возвращает разобранные данные и пробрасывает ошибку дальше. Используйте `try/catch/finally` и `await`.',
                starterCode: 'async function fetchJson(url, timeoutMs = 5000) {\n  // создайте контроллер и таймер\n}\n',
                mustInclude: [
                  {
                    pattern: 'async\\s+function\\s+fetchJson',
                    message: 'Объявите async-функцию fetchJson.',
                  },
                  {
                    pattern: 'AbortController',
                    message: 'Создайте AbortController для отмены запроса.',
                  },
                  {
                    pattern: 'await\\s+fetch\\s*\\(',
                    message: 'Дождитесь fetch через await.',
                  },
                  {
                    pattern: '\\.ok\\b',
                    message: 'Проверьте response.ok перед разбором JSON.',
                  },
                  {
                    pattern: 'try\\s*\\{',
                    message: 'Оберните запрос в try.',
                  },
                  {
                    pattern: 'catch\\s*\\(',
                    message: 'Добавьте catch для обработки ошибки.',
                  },
                  {
                    pattern: 'finally\\s*\\{',
                    message: 'Добавьте finally для очистки таймера.',
                  },
                  {
                    pattern: 'clearTimeout\\s*\\(',
                    message: 'Очистите таймер через clearTimeout.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.then\\s*\\(',
                    message: 'В этом задании используйте async/await, а не .then.',
                  },
                ],
                explanation: 'Контроллер создаётся до запроса, таймер вызывает abort; fetch получает signal. После await проверяем res.ok и бросаем Error. catch может отличить AbortError, finally очищает таймер. Возвращаем await res.json().',
              },
            },
          ],
        },
        {
          id: 'js-l9',
          title: 'DOM и события',
          minutes: 50,
          steps: [
            {
              id: 'js-l9-s1',
              title: 'Поиск, создание и изменение элементов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'DOM — живое дерево документа. Искать элементы лучше через `document.querySelector` и `querySelectorAll`: первый возвращает первый совпавший узел или `null`, второй — статический `NodeList`. `getElementById` быстрее, но привязан к `id`. Новый элемент создают через `document.createElement`, заполняют `textContent`, добавляют `append`, `prepend`, `before`, `after` или `insertAdjacentHTML`. Для классов удобны `classList.add/remove/toggle`, для стилей — `style`, но постоянное оформление лучше держать в CSS-классах. Изменение DOM дорого: каждая вставка может вызвать пересчёт стилей и перерисовку. Поэтому элементы собирают в `DocumentFragment` или вставляют одним блоком, а не по одному в цикле.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const list = document.querySelector(\'#tasks\');\nconst fragment = document.createDocumentFragment();\n\nfor (const task of tasks) {\n  const li = document.createElement(\'li\');\n  li.className = \'task\';\n  li.textContent = task.title;       // безопасно: текст, а не HTML\n  li.dataset.id = task.id;           // data-id="..."\n  fragment.append(li);\n}\n\nlist.replaceChildren(fragment);      // одна вставка вместо N',
                  caption: 'Собрать в Fragment и вставить один раз',
                },
                {
                  type: 'list',
                  items: [
                    '`querySelectorAll` возвращает статический список: новые элементы в него не попадут; живой — у `getElementsByClassName`.',
                    '`textContent` читает и пишет текст, не парсит HTML; `innerHTML` парсит строку и создаёт узлы.',
                    '`remove()` удаляет узел, `replaceChildren()` заменяет всех детей, `closest()` ищет предка по селектору.',
                    '`dataset` отражает атрибуты `data-*`: `data-user-id` превращается в `dataset.userId`.',
                    '`element.matches(selector)` проверяет совпадение, `closest` идёт вверх по дереву; `insertAdjacentHTML` вставляет HTML-строку и требует доверенного источника.',
                    'Проверяйте `null` после `querySelector`: обращение к свойству `null` — частая ошибка новичка.',
                  ],
                },
                {
                  type: 'note',
                  text: '`innerHTML` с пользовательскими данными — прямой путь к XSS: строка `<img src=x onerror=alert(1)>` выполнится как код. Для текста используйте `textContent` или `createTextNode`. Если HTML действительно нужен, санируйте его и помните, что `innerHTML` уничтожает обработчики и состояние старых узлов. Ещё ошибка — менять `style` в цикле на сотнях элементов: браузер пересчитывает раскладку; лучше переключить один класс на контейнере.',
                },
              ],
            },
            {
              id: 'js-l9-s2',
              title: 'События, всплытие и делегирование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Событие проходит три фазы: погружение (capture) от `window` к цели, фаза цели и всплытие (bubbling) обратно. По умолчанию `addEventListener` слушает всплытие; `{ capture: true }` — погружение. `event.target` — реальный источник, `event.currentTarget` — элемент, на котором висит обработчик. `stopPropagation` останавливает движение события, `preventDefault` отменяет действие браузера (переход по ссылке, отправку формы), но не всплытие. Объект события содержит `type`, `target` и `currentTarget`; для одноразовых обработчиков есть `{ once: true }`, для скролла — `{ passive: true }`. Делегирование — один обработчик на контейнере вместо обработчиков на каждом ребёнке: событие всплывает, вы проверяете `target.closest(\'.item\')` и работаете с ним. Это экономит память и автоматически работает для динамически добавленных элементов.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const list = document.querySelector(\'#tasks\');\n\nlist.addEventListener(\'click\', (event) => {\n  const item = event.target.closest(\'.task\');\n  if (!item || !list.contains(item)) return;\n\n  if (event.target.closest(\'.delete\')) {\n    item.remove();\n  } else {\n    item.classList.toggle(\'done\');\n  }\n});',
                  caption: 'Один обработчик на список обслуживает все карточки, включая будущие',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart TD\n  A[Погружение: window → document → контейнер] --> B[Цель: button]\n  B --> C[Всплытие: контейнер → document → window]\n  C --> D[Обработчик на контейнере ловит событие]',
                  caption: 'Две фазы пути события: capture и bubbling',
                },
                {
                  type: 'note',
                  text: 'Если обработчик вложенного элемента вызывает `stopPropagation`, делегирование на контейнере не сработает — это частая причина «клик не ловится». Не путайте `stopPropagation` и `preventDefault`: первый про путь события, второй про действие браузера. `event.target` может быть вложенным `<span>` или `<svg>`, а не самой кнопкой — поэтому `closest` надёжнее прямого сравнения. И не вешайте `addEventListener` в цикле на 1000 строк, если можно делегировать. `stopImmediatePropagation` дополнительно отменяет остальные обработчики на том же элементе.',
                },
              ],
            },
            {
              id: 'js-l9-s3',
              title: 'Проверка: события и DOM',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте понятие DOM-событий и его смысл.',
                pairs: [
                  {
                    left: '`event.target`',
                    right: 'Реальный элемент, на котором произошло событие',
                  },
                  {
                    left: '`event.currentTarget`',
                    right: 'Элемент, на котором сейчас выполняется обработчик',
                  },
                  {
                    left: '`stopPropagation()`',
                    right: 'Останавливает дальнейшее погружение или всплытие',
                  },
                  {
                    left: '`preventDefault()`',
                    right: 'Отменяет стандартное действие браузера',
                  },
                  {
                    left: '`{ capture: true }`',
                    right: 'Заставляет обработчик сработать на фазе погружения',
                  },
                ],
                explanation: 'target — источник, currentTarget — владелец обработчика; во время делегирования они различаются. stopPropagation управляет путём события, preventDefault — поведением браузера (переход, отправка формы). capture включается опцией и позволяет поймать событие до цели.',
              },
            },
            {
              id: 'js-l9-s4',
              title: 'Формы, dataset и безопасность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Форма — основной способ ввода. Отправку перехватывают через `submit` и `event.preventDefault()`, иначе страница перезагрузится. Значения читают из `input.value`, `select.value`, `checkbox.checked`; `FormData` удобен для групповой отправки, а `form.elements` даёт доступ к полям по `name`. Валидация бывает встроенной (`required`, `type="email"`, `minlength`) и собственной; на сервере её всё равно повторяют. `dataset` хранит небольшие данные прямо в разметке (`data-id`), но не секреты и не большие объекты. Для вывода текста используйте `textContent`, для HTML — только доверенные шаблоны и санитайзер. Производительность: минимизируйте чтение layout-свойств (`offsetHeight`, `getBoundingClientRect`) в циклах и группируйте изменения DOM.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const form = document.querySelector(\'#profile\');\nform.addEventListener(\'submit\', (event) => {\n  event.preventDefault();\n  const data = new FormData(form);\n  const name = String(data.get(\'name\') ?? \'\').trim();\n  if (name.length < 2) {\n    form.querySelector(\'.error\').textContent = \'Имя слишком короткое\';\n    return;\n  }\n  console.log({ name, city: data.get(\'city\') });\n});',
                  caption: 'Перехват submit, FormData и понятная ошибка рядом с полем',
                },
                {
                  type: 'table',
                  head: [
                    'Задача',
                    'Инструмент',
                    'Подводный камень',
                  ],
                  rows: [
                    [
                      'Вывести пользовательский текст',
                      '`textContent`',
                      '`innerHTML` выполнит разметку и откроет XSS',
                    ],
                    [
                      'Получить значение поля',
                      '`input.value`',
                      'Для чекбокса нужен `checked`, а не `value`',
                    ],
                    [
                      'Передать id из разметки',
                      '`dataset.id`',
                      'В `data-*` не стоит хранить секреты',
                    ],
                    [
                      'Обработать отправку формы',
                      '`submit` + `preventDefault`',
                      'Без `preventDefault` страница перезагрузится',
                    ],
                    [
                      'Добавить много узлов',
                      '`DocumentFragment`',
                      'Вставка по одному в цикле вызывает лишние перерасчёты',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Самая опасная ошибка — вставлять `innerHTML` из пользовательского ввода или URL-параметра. Даже «безобидный» `<img src=x onerror=...>` выполнит код. `textContent` экранирует всё автоматически. Если нужен HTML из пользовательских данных, применяйте проверенный санитайзер и политику CSP. Ещё ошибки: `label` без `for`/вложенности, кнопка внутри формы без `type="button"` (она отправит форму), и чтение `value` до того, как DOM загрузился — ставьте `defer` или слушайте `DOMContentLoaded`.',
                },
              ],
            },
            {
              id: 'js-l9-s5',
              title: 'Проверка: инструменты DOM',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Выберите инструмент, который лучше всего решает каждую задачу.',
                columns: [
                  'textContent',
                  'innerHTML',
                  'dataset',
                  'addEventListener',
                ],
                rows: [
                  {
                    label: 'Вставить имя пользователя без риска XSS',
                    correct: [
                      'textContent',
                    ],
                  },
                  {
                    label: 'Отрисовать доверенный HTML-шаблон',
                    correct: [
                      'innerHTML',
                    ],
                  },
                  {
                    label: 'Прочитать `data-id` у кнопки',
                    correct: [
                      'dataset',
                    ],
                  },
                  {
                    label: 'Поймать клики по динамически добавленным карточкам',
                    correct: [
                      'addEventListener',
                    ],
                  },
                ],
                explanation: 'Пользовательский текст — только textContent: innerHTML интерпретирует разметку и открывает XSS. innerHTML уместен для доверенного шаблона, но уничтожает старые узлы и обработчики. dataset читает data-атрибуты, addEventListener (обычно на контейнере) ловит клики по будущим элементам благодаря всплытию.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'js-m4',
      title: 'Современный JS',
      lessons: [
        {
          id: 'js-l10',
          title: 'Модули, npm и tooling',
          minutes: 35,
          steps: [
            {
              id: 'js-l10-s1',
              title: 'Модули ESM: import и export',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Модуль — это файл со своей областью видимости, строгим режимом по умолчанию и явным списком того, что он отдаёт наружу. В ESM связи между файлами статические: инструкции import и export разбираются до выполнения кода, поэтому сборщик видит весь граф зависимостей, а обращение к несуществующему экспорту падает при загрузке, а не посреди работы приложения. Импорт обязан быть на верхнем уровне модуля; условная загрузка делается через динамический import(), который возвращает промис. Из статичности следует важное свойство — живые привязки: импортированное имя отражает текущее значение переменной в модуле-источнике, а не копию на момент импорта. Поэтому циклы импортов опасны: одна из сторон может увидеть переменную ещё в состоянии временной мёртвой зоны (TDZ) и получить ReferenceError.',
                },
                {
                  type: 'list',
                  items: [
                    'Именованный: export const API_URL = \'/api\'; import { API_URL } from \'./config.js\'; — имена должны совпасть.',
                    'По умолчанию: export default function format() {}; импорт без скобок и с любым именем: import format from \'./format.js\'.',
                    'Одновременно: import formatDate, { formatPrice } from \'./format.js\'; — сначала default, потом именованные.',
                    'Реэкспорт для публичного входа пакета: export { formatPrice } from \'./format.js\'; export * from \'./date.js\'.',
                    'Псевдонимы: import { API_URL as base } from \'./config.js\'; export { internal as publicName }.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: '// format.js\nexport function formatPrice(value) {\n  return new Intl.NumberFormat(\'ru-RU\', { style: \'currency\', currency: \'RUB\' }).format(value);\n}\nexport default function formatDate(date) {\n  return new Intl.DateTimeFormat(\'ru-RU\').format(date);\n}\n\n// app.js\nimport formatDate, { formatPrice } from \'./format.js\';\n\n// тяжёлый модуль — отдельным чанком и только по действию\nasync function showChart(total) {\n  const { renderChart } = await import(\'./chart.js\');\n  renderChart(document.querySelector(\'#chart\'), total);\n}\n\ndocument.querySelector(\'#total\').textContent = formatPrice(1990);',
                  caption: 'default и именованный экспорт в одном модуле; динамический import() отдаёт промис с модулем.',
                },
                {
                  type: 'note',
                  text: 'Частые ошибки: перепутать default и именованный импорт (import formatPrice from \'./format.js\' даст undefined при именованном экспорте), забыть расширение .js в относительном пути под Node ESM, вызвать import() без await и получить Promise вместо модуля, подключить код в браузере обычным <script> вместо <script type="module">. Модули исполняются один раз, отложенно (как defer), и при загрузке с другого origin требуют корректных CORS-заголовков.',
                },
              ],
            },
            {
              id: 'js-l10-s2',
              title: 'package.json и npm-скрипты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'package.json — манифест проекта и единственное место, где описано, как проект собирать, запускать и проверять. Ключевые поля: name и version, "private": true для приложения, "type": "module", чтобы Node трактовал .js как ESM, engines для версии Node и scripts для команд. Зависимости делятся на две группы: в dependencies попадает то, что нужно в рантайме (клиент API, схема валидации), в devDependencies — инструменты разработки: сборщик, линтер, форматтер, тест-раннер. Версии задаются по semver с диапазоном: ^1.4.2 разрешает обновления минорной версии, ~1.4.2 — только патчи, точное 1.4.2 фиксируется жёстко. Рядом лежит lock-файл: он фиксирует конкретное дерево зависимостей, и именно его нужно коммитить.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  code: '{\n  "name": "shop-ui",\n  "private": true,\n  "version": "0.1.0",\n  "type": "module",\n  "engines": { "node": ">=20" },\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview",\n    "lint": "eslint . --max-warnings 0",\n    "format": "prettier --write .",\n    "test": "vitest run"\n  },\n  "dependencies": { "zod": "^3.23.8" },\n  "devDependencies": {\n    "vite": "^5.4.0",\n    "eslint": "^9.9.0",\n    "prettier": "^3.3.3",\n    "vitest": "^2.0.5"\n  }\n}',
                },
                {
                  type: 'table',
                  head: [
                    'Поле или команда',
                    'Что делает',
                    'Типичная ошибка',
                  ],
                  rows: [
                    [
                      'dependencies',
                      'Пакеты, нужные приложению в рантайме',
                      'Ставить сюда vite и eslint, раздувая прод-зависимости',
                    ],
                    [
                      'devDependencies',
                      'Инструменты сборки, линта и тестов',
                      'Класть сюда то, что импортируется в коде',
                    ],
                    [
                      'npm ci',
                      'Установка строго по lock-файлу в чистой среде',
                      'Использовать npm install в CI и получать дрейф версий',
                    ],
                    [
                      'npm run build -- --mode staging',
                      'Передаёт аргументы в скрипт после --',
                      'Писать флаги до --, где их забирает сам npm',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'npm-скрипты — контракт проекта: одна команда npm run build одинаково работает у всех и в CI. Хуки pre/post (prebuild, posttest) выполняются автоматически, на них удобно вешать очистку dist. Разовые пакеты запускают через npx, не добавляя в проект. Не коммитьте node_modules и не удаляйте lock-файл «чтобы не конфликтовало»: без него сборки перестают быть воспроизводимыми.',
                },
              ],
            },
            {
              id: 'js-l10-s3',
              title: 'Проверка: поля package.json и команды',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте поле package.json или команду с их назначением в проекте.',
                pairs: [
                  {
                    left: '"type": "module"',
                    right: 'Node читает .js как ESM: import и export работают без флагов и переименований в .mjs',
                  },
                  {
                    left: 'devDependencies',
                    right: 'Инструменты разработки: сборщик, линтер, тестовый раннер',
                  },
                  {
                    left: 'lock-файл',
                    right: 'Зафиксированное дерево версий, по которому npm ci собирает проект',
                  },
                  {
                    left: 'npm run dev',
                    right: 'Запуск dev-сервера с горячей заменой модулей',
                  },
                  {
                    left: 'browserslist',
                    right: 'Список целевых браузеров для транспиляции и автопрефиксов',
                  },
                  {
                    left: 'eslint --fix',
                    right: 'Автоматическое исправление части нарушений и потенциальных ошибок',
                  },
                ],
                shuffle: true,
                explanation: 'type module включает ESM в Node, devDependencies отделяют инструменты от рантайма, lock-файл обеспечивает воспроизводимость установки. npm run dev поднимает dev-сервер Vite с HMR, browserslist задаёт целевые браузеры для сборки, а eslint --fix правит то, что можно исправить автоматически; остальные нарушения линтер показывает с правилом и строкой.',
              },
            },
            {
              id: 'js-l10-s4',
              title: 'Сборка, транспиляция и качество кода',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сборщик решает три задачи: превращает граф модулей в файлы, которые эффективно грузит браузер, применяет транспиляцию под целевые браузеры и даёт режим разработки с горячей заменой модулей. Vite в dev-режиме отдаёт файлы по требованию через нативные ESM и esbuild, поэтому старт почти мгновенный, а в production собирает Rollup-бандл с минификацией, tree shaking и разбиением на чанки. Без сборки браузер получает десятки отдельных запросов и полный объём библиотек, включая неиспользуемый код. Совместимость распадается на две разные проблемы: синтаксис (стрелки, optional chaining, классы) лечится транспиляцией, а отсутствующие API (fetch, structuredClone, Promise.allSettled) — полифилами или feature detection. Полифил не добавит синтаксис, а транспиляция не добавит метод. Dev и production отличаются только режимом: один и тот же граф модулей, но без минификации и с HMR.',
                },
                {
                  type: 'mermaid',
                  caption: 'Путь кода от исходников до браузера',
                  code: 'flowchart LR\n  A["src/*.js"] --> B["Vite dev: esbuild + HMR"]\n  A --> C["Vite build: Rollup"]\n  C --> D["dist/assets/*.js и *.css"]\n  C --> E["ленивые чанки из import()"]\n  D --> F["браузер"]\n  G["ESLint"] --> A\n  H["Prettier"] --> A',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: '# каркас проекта на Vite\nnpm create vite@latest shop-ui -- --template vanilla\ncd shop-ui && npm install\n\nnpm run dev      # dev-сервер с HMR\nnpm run build    # production-сборка в dist\nnpm run preview  # локальная проверка собранного dist\n\nnpx eslint . --fix\nnpx prettier --check .',
                },
                {
                  type: 'note',
                  text: 'ESLint и Prettier не конкурируют: линтер ищет ошибки и потенциальные баги, форматтер выравнивает код. Чтобы правила не спорили, подключают eslint-config-prettier и запускают оба инструмента в редакторе и в CI. Типичные ошибки: отключать правило вместо исправления, оставлять browserslist по умолчанию и незаметно собирать бандл под старые браузеры, добавлять полифил вместо изменения синтаксиса, коммитить dist и одновременно собирать его в CI заново.',
                },
              ],
            },
            {
              id: 'js-l10-s5',
              title: 'Практика: манифест проекта на Vite',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Соберите package.json для приложения на ESM со сборщиком Vite: включите ESM, приватность, скрипты dev и build, а также vite в devDependencies.',
                starterCode: '{\n  "name": "shop-ui",\n  "version": "0.1.0"\n}\n',
                placeholder: '"private": true,\n  "type": "module",\n  "scripts": { "dev": "vite", "build": "vite build" },\n  "devDependencies": { "vite": "^5.4.0" }',
                mustInclude: [
                  {
                    pattern: '"type"\\s*:\\s*"module"',
                    message: 'Укажите "type": "module", чтобы Node и сборщик трактовали файлы как ESM',
                  },
                  {
                    pattern: '"scripts"\\s*:\\s*\\{',
                    message: 'Добавьте секцию scripts',
                  },
                  {
                    pattern: '"dev"\\s*:\\s*"vite"',
                    message: 'Скрипт dev должен запускать vite',
                  },
                  {
                    pattern: '"build"\\s*:\\s*"vite build"',
                    message: 'Скрипт build должен запускать vite build',
                  },
                  {
                    pattern: '"devDependencies"\\s*:\\s*\\{[^}]*"vite"\\s*:',
                    message: 'Vite — инструмент разработки, он ставится в devDependencies',
                  },
                  {
                    pattern: '"private"\\s*:\\s*true',
                    message: 'Приложение не публикуется в npm: добавьте "private": true',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '"dependencies"\\s*:\\s*\\{[^}]*"vite"',
                    message: 'Vite не должен попадать в dependencies: в рантайме он не нужен',
                  },
                  {
                    pattern: '"vite"\\s*:\\s*"\\*"',
                    message: 'Не фиксируйте wildcard-версию: укажите диапазон, например ^5.4.0',
                  },
                ],
                explanation: 'Минимальный рабочий манифест приложения: private true защищает от случайной публикации, type module включает ESM, scripts задают контракт запуска, а vite живёт в devDependencies, потому что в собранном виде он не нужен. Диапазон ^5.4.0 разрешает патчи и минорные обновления, точное дерево фиксирует lock-файл, а установка в CI идёт через npm ci.',
              },
            },
          ],
        },
        {
          id: 'js-l11',
          title: 'Классы, прототипы, this',
          minutes: 35,
          steps: [
            {
              id: 'js-l11-s1',
              title: 'Прототипы и цепочка наследования',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'У каждого объекта в JavaScript есть внутренний слот [[Prototype]] — ссылка на другой объект или null. Чтение свойства идёт по цепочке: сначала собственные свойства объекта, затем прототип, затем его прототип и так до null. Если свойство не найдено нигде, возвращается undefined; запись всегда создаёт собственное свойство, если только в цепочке нет сеттера. Свойство prototype есть только у функций: new создаёт объект и ставит ему [[Prototype]] равным Fn.prototype, поэтому методы, положенные на Fn.prototype, видны всем экземплярам и существуют в одном экземпляре. Классы — синтаксический сахар над этой моделью: методы класса попадают в Class.prototype, а поля — в каждый созданный объект. Проверять принадлежность нужно правильно: Object.hasOwn(obj, \'x\') смотрит только собственные свойства, \'x\' in obj — всю цепочку, Object.getPrototypeOf(obj) даёт следующий прототип.',
                },
                {
                  type: 'mermaid',
                  caption: 'Цепочка прототипов экземпляра Dog',
                  code: 'flowchart TD\n  R["rex: { name: \'Rex\' }"] --> P1["Dog.prototype: bark"]\n  P1 --> P2["Animal.prototype: eat"]\n  P2 --> P3["Object.prototype: toString"]\n  P3 --> N[null]',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'function Animal(name) {\n  this.name = name;\n}\nAnimal.prototype.eat = function () {\n  return `${this.name} ест`;\n};\n\nfunction Dog(name) {\n  Animal.call(this, name);\n}\nDog.prototype = Object.create(Animal.prototype);\nDog.prototype.constructor = Dog;\nDog.prototype.bark = function () {\n  return `${this.name} лает`;\n};\n\nconst rex = new Dog(\'Rex\');\nrex.bark();                                     // \'Rex лает\'\nObject.hasOwn(rex, \'bark\');                     // false — метод на прототипе\n\'bark\' in rex;                                  // true — in видит всю цепочку\nObject.getPrototypeOf(rex) === Dog.prototype;   // true',
                },
                {
                  type: 'note',
                  text: 'Ошибки, которые ломают модель: класть метод-стрелку на prototype (у стрелки нет своего this), забывать new и писать в globalThis вместо экземпляра, перезаписывать Dog.prototype после создания экземпляров (старые объекты остаются с прежним прототипом). Отдельно опасно дописывать свойства в Object.prototype — так ломается for...in во всём приложении.',
                },
              ],
            },
            {
              id: 'js-l11-s2',
              title: 'Классы, приватные поля и static',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Класс объявляет конструктор, методы и поля, но работает по той же прототипной модели: методы находятся в Class.prototype, а поля инициализируются в каждом экземпляре. Приватные поля с решёткой (#balance) — настоящая инкапсуляция на уровне языка: снаружи к ним нельзя обратиться ни через точку, ни через скобки, попытка вызовет SyntaxError при разборе. Приватное поле проверяют бренд-чеком: if (#balance in account). Статические методы и поля принадлежат классу, а не экземпляру: это фабрики, константы и счётчики. Наследование через extends задаёт прототипы и для класса, и для Class.prototype; в конструкторе наследника нельзя обращаться к this до super(), а метод родителя переопределяется объявлением с тем же именем.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'class Account {\n  #balance = 0;\n  static #count = 0;\n\n  constructor(owner, initial = 0) {\n    this.owner = owner;\n    this.#balance = initial;\n    Account.#count += 1;\n  }\n\n  get balance() {\n    return this.#balance;\n  }\n\n  deposit(amount) {\n    if (!Number.isFinite(amount) || amount <= 0) throw new RangeError(\'Сумма должна быть > 0\');\n    this.#balance += amount;\n    return this;\n  }\n\n  static hasBalance(obj) {\n    return #balance in obj;\n  }\n\n  static get count() {\n    return Account.#count;\n  }\n}\n\nclass Savings extends Account {\n  constructor(owner, initial, rate) {\n    super(owner, initial); // this доступен только после super()\n    this.rate = rate;\n  }\n\n  deposit(amount) {\n    return super.deposit(amount * (1 + this.rate));\n  }\n}\n\nconst acc = new Savings(\'Анна\', 1000, 0.05);\nacc.deposit(100).balance;   // 1105\nacc instanceof Account;     // true',
                  caption: 'Приватные поля, геттер, static и переопределение метода с вызовом super.',
                },
                {
                  type: 'list',
                  items: [
                    'Поля объявляются в теле класса и инициализируются в экземпляре: в наследнике — сразу после super().',
                    'Приватное поле не выводится через JSON.stringify и Object.keys — это часть инкапсуляции.',
                    'static-методы вызываются на классе: Savings.count, и не видны на экземпляре.',
                    'extends наследует и статику: дочерний класс получает её через свой [[Prototype]].',
                    'super.method() вызывает реализацию родителя, super(...) — его конструктор.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не путайте приватное поле с соглашением об имени: #x действительно недоступно снаружи, а _x — просто договорённость. Ошибки новичка: обращаться к this в наследнике до super(), читать #balance через квадратные скобки (SyntaxError), путать статический метод с методом экземпляра.',
                },
              ],
            },
            {
              id: 'js-l11-s3',
              title: 'Проверка: порядок выполнения new',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги выполнения new Dog(\'Rex\') для class Dog extends Animal в правильном порядке.',
                items: [
                  'Выполняется остальная часть конструктора Dog',
                  'Экземпляр создаётся с [[Prototype]] = Dog.prototype',
                  'Возвращается экземпляр (или объект, который вернул конструктор)',
                  'Вызывается super(name): выполняется конструктор Animal с этим объектом',
                  'Инициализируются собственные поля, объявленные в Dog',
                ],
                correct: [
                  'Экземпляр создаётся с [[Prototype]] = Dog.prototype',
                  'Вызывается super(name): выполняется конструктор Animal с этим объектом',
                  'Инициализируются собственные поля, объявленные в Dog',
                  'Выполняется остальная часть конструктора Dog',
                  'Возвращается экземпляр (или объект, который вернул конструктор)',
                ],
                explanation: 'Сначала движок создаёт объект с прототипом Dog.prototype и только потом передаёт управление super(): this в наследнике существует лишь после вызова родительского конструктора. После super() проходят инициализаторы полей Dog, затем тело конструктора Dog, и в конце возвращается объект.',
              },
            },
            {
              id: 'js-l11-s4',
              title: 'this: методы, стрелки, bind/call/apply',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Значение this определяется не местом объявления функции, а способом вызова. Базовых случаев пять: метод через точку (this — объект-владелец), свободный вызов (undefined в модуле и строгом режиме, иначе globalThis), call/apply/bind (this задан явно), new (this — новый объект) и стрелка (своего this нет, берётся из лексической области). Метод, переданный колбэком, теряет контекст: ссылка на функцию ничего не помнит об объекте. Решения: стрелка-обёртка, bind с сохранением ссылки для removeEventListener, поле класса со стрелкой. bind не вызывает функцию, а возвращает связанную копию; последующий call её this не изменит.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const user = {\n  name: \'Анна\',\n  greet(greeting) {\n    return `${greeting}, ${this.name}!`;\n  },\n};\n\nconst lose = user.greet;\nlose(\'Привет\');                                  // TypeError: this === undefined\nuser.greet(\'Привет\');                            // \'Привет, Анна!\'\n\nconst bound = user.greet.bind(user, \'Здравствуйте\');\nbound();                                         // \'Здравствуйте, Анна!\'\nuser.greet.call({ name: \'Борис\' }, \'Привет\');    // \'Привет, Борис!\'\nuser.greet.apply({ name: \'Вера\' }, [\'Привет\']);  // \'Привет, Вера!\'\n\nclass Button {\n  label = \'Ок\';\n  handleClick = () => console.log(this.label);    // поле-стрелка держит this\n  handleClickOld() {\n    console.log(this.label);                      // this потеряется в колбэке\n  }\n}\nconst btn = new Button();\nsetTimeout(btn.handleClickOld, 0);                // TypeError\nsetTimeout(btn.handleClick, 0);                   // \'Ок\'',
                },
                {
                  type: 'table',
                  head: [
                    'Ситуация',
                    'Чему равен this',
                    'Как исправить',
                  ],
                  rows: [
                    [
                      'setTimeout(obj.method, 0)',
                      'undefined в модуле и строгом режиме',
                      'Стрелка-обёртка или bind',
                    ],
                    [
                      'el.addEventListener(\'click\', () => this.close())',
                      'this класса из замыкания',
                      'Стрелка захватывает контекст',
                    ],
                    [
                      'const f = obj.method; f()',
                      'undefined',
                      'f.call(obj) или сохранить контекст заранее',
                    ],
                    [
                      'new Fn()',
                      'новый экземпляр',
                      'Не возвращать примитив из конструктора',
                    ],
                    [
                      'fn.call(null)',
                      'null в строгом режиме, globalThis вне его',
                      'Явно передавать нужный объект',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверяйте себя вопросом «как эта функция вызвана?», а не «где она объявлена?». Две ловушки встречаются чаще всего: колбэк в setTimeout теряет this, а removeEventListener с другой ссылкой не снимает обработчик — сохраняйте связанную функцию в поле. Стрелка не может быть конструктором, у неё нет arguments и собственного this. instanceof проверяет наличие Fn.prototype в цепочке, но доверяет Symbol.hasInstance и не работает между realm.',
                },
              ],
            },
            {
              id: 'js-l11-s5',
              title: 'Проверка: this и прототипы',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о this, прототипах и классах верны? Выберите все верные.',
                options: [
                  {
                    id: 'a',
                    text: 'Метод, вызванный как obj.m(), получает this = obj',
                  },
                  {
                    id: 'b',
                    text: 'Стрелочная функция получает this в момент вызова, как обычная',
                  },
                  {
                    id: 'c',
                    text: 'instanceof возвращает true, если Fn.prototype присутствует в цепочке прототипов объекта',
                  },
                  {
                    id: 'd',
                    text: 'Приватное поле #x доступно любому коду, получившему ссылку на объект',
                  },
                  {
                    id: 'e',
                    text: 'fn.call(obj, 1) вызывает fn сразу с this = obj и аргументом 1',
                  },
                  {
                    id: 'f',
                    text: 'Передача obj.method в setTimeout сохраняет this',
                  },
                  {
                    id: 'g',
                    text: 'Класс, объявленный через class, поднимается так же, как function',
                  },
                ],
                correct: [
                  'a',
                  'c',
                  'e',
                ],
                partial: true,
                explanation: 'this задаётся способом вызова: точка даёт объект-владелец, call и apply задают его явно, bind возвращает связанную копию. Стрелки своего this не имеют и берут его из лексической области, поэтому подменить его через call нельзя. instanceof проверяет наличие Fn.prototype в цепочке прототипов. Приватные поля закрыты на уровне языка: снаружи доступ даёт только бренд-чек #x in obj. class не поднимается — имя в TDZ.',
              },
            },
          ],
        },
        {
          id: 'js-l12',
          title: 'Практикум: интерактивная страница',
          minutes: 40,
          steps: [
            {
              id: 'js-l12-s1',
              title: 'fetch, отмена и состояния загрузки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'fetch возвращает промис, который отклоняется только при сетевой ошибке: HTTP-статусы 404 и 500 считаются успешно выполненным запросом. Поэтому после await fetch(...) всегда проверяйте response.ok и разбирайте тело только при успехе; response.json() читает поток и может быть вызван один раз. Для отмены служит AbortController: таймаут или уход со страницы прерывают запрос, и fetch отклоняется с DOMException, у которого name === \'AbortError\'. Интерфейс загрузки удобно описывать явной машиной состояний: idle, loading, error, empty, data. Единый объект состояния — источник правды: по нему рендерится разметка, и невозможно одновременно показать спиннер и старые данные.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const state = { status: \'idle\', items: [], error: null };\nlet controller;\n\nasync function loadItems() {\n  controller?.abort();\n  controller = new AbortController();\n  const timer = setTimeout(() => controller.abort(), 8000);\n  setState({ status: \'loading\', items: [], error: null });\n\n  try {\n    const res = await fetch(\'/api/items\', { signal: controller.signal });\n    if (!res.ok) throw new Error(`HTTP ${res.status}`);\n    const items = await res.json();\n    setState({ status: items.length ? \'data\' : \'empty\', items, error: null });\n  } catch (err) {\n    if (err.name === \'AbortError\') return;\n    setState({ status: \'error\', items: [], error: \'Не удалось загрузить список\' });\n  } finally {\n    clearTimeout(timer);\n  }\n}\n\nfunction render() {\n  if (state.status === \'loading\') list.setAttribute(\'aria-busy\', \'true\');\n  else list.removeAttribute(\'aria-busy\');\n}',
                },
                {
                  type: 'list',
                  items: [
                    'loading: скелетон или спиннер, aria-busy="true", повторная загрузка заблокирована.',
                    'error: текст ошибки в role="alert", кнопка «Повторить», детали — в консоль.',
                    'empty: явное сообщение «Пока пусто» и подсказка, что сделать.',
                    'data: список из state.items без дублирования узлов при повторном запросе.',
                    'Отмена: AbortController на таймаут и на размонтирование компонента.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классические ошибки: вызывать res.json() без проверки res.ok и получать ошибку разбора при ответе 500; забыть await и отрендерить Promise; оставлять запрос без отмены при быстром переключении страниц; дописывать элементы при каждом рендере, получая дубли; показывать пользователю внутренний URL API и стектрейс.',
                },
                {
                  type: 'runtime',
                  runtime: {
                    language: 'javascript',
                    task: 'Реализуйте функцию sumEven(numbers), которая возвращает сумму всех чётных чисел массива. Пустой массив даёт 0.',
                    starterCode: 'function sumEven(numbers) {\n  // ваш код\n}\n',
                    solution: 'function sumEven(numbers) {\n  return numbers.filter((n) => n % 2 === 0).reduce((a, b) => a + b, 0);\n}\n',
                    functionName: 'sumEven',
                    tests: [
                      { name: 'пустой массив', args: [[]], expected: 0 },
                      { name: 'смешанные числа', args: [[1, 2, 3, 4]], expected: 6 },
                      { name: 'отрицательные', args: [[-2, 5, -4]], expected: -6 },
                    ],
                    hint: 'Сначала отфильтруйте чётные, затем сложите через reduce.',
                    forbidden: ['eval\\s*\\('],
                  },
                },
              ],
            },
            {
              id: 'js-l12-s2',
              title: 'Рендер списка, форма и доступность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Безопасный рендер начинается с textContent и createElement, а не с innerHTML: ответ API может содержать HTML и скрипт, и вставка его через innerHTML — готовый XSS. Форма опирается на нативную валидацию: type, required, minlength и pattern работают без JavaScript и доступны скринридеру, свои правила добавляют через setCustomValidity. Ошибку мало выделить красным: текст связывают с полем через aria-describedby, помечают поле aria-invalid="true" и переводят на него фокус. Кнопку отправки блокируют на время запроса, а результат сообщают через область с role="status".',
                },
                {
                  type: 'code',
                  lang: 'html',
                  code: '<form id="order" novalidate>\n  <label for="email">Почта</label>\n  <input id="email" name="email" type="email" required aria-describedby="email-error" />\n  <p id="email-error" class="error" role="alert" hidden>Введите корректный адрес</p>\n\n  <ul id="items" aria-live="polite"></ul>\n\n  <button type="submit">Оформить</button>\n  <p id="status" role="status"></p>\n</form>',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'const form = document.querySelector(\'#order\');\nconst email = form.querySelector(\'#email\');\nconst errorBox = form.querySelector(\'#email-error\');\n\nfunction renderList(items) {\n  const list = document.querySelector(\'#items\');\n  const frag = document.createDocumentFragment();\n  for (const item of items) {\n    const li = document.createElement(\'li\');\n    li.textContent = item.title; // не innerHTML\n    frag.append(li);\n  }\n  list.replaceChildren(frag); // очистка и вставка за один шаг\n}\n\nform.addEventListener(\'submit\', async (event) => {\n  event.preventDefault();\n  errorBox.hidden = true;\n  email.removeAttribute(\'aria-invalid\');\n  if (!email.checkValidity()) {\n    errorBox.hidden = false;\n    email.setAttribute(\'aria-invalid\', \'true\');\n    email.focus();\n    return;\n  }\n  const button = form.querySelector(\'button\');\n  button.disabled = true;\n  try {\n    await sendOrder(new FormData(form));\n    document.querySelector(\'#status\').textContent = \'Заказ отправлен\';\n  } finally {\n    button.disabled = false;\n  }\n});',
                },
                {
                  type: 'note',
                  text: 'Ошибки: рендерить данные API через innerHTML; проверять только на клиенте и не дублировать правила на сервере; отключать кнопку без сообщения о причине; забывать про порядок табуляции и видимую рамку фокуса.',
                },
              ],
            },
            {
              id: 'js-l12-s3',
              title: 'Проверка: состояния и доступность',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании загрузки списка.',
                text: 'Загрузку данных описывают явной ____ состояний, чтобы интерфейс показывал ровно одну ветку. Пока запрос идёт, контейнер списка помечают атрибутом aria-____="true" и показывают скелетон. Если сервер вернул 500, это не успешный ответ: проверка свойства response.____ отделяет успех от ошибки, а текст ошибки выводят в область с role="____", чтобы скринридер объявил её сразу. При пустом массиве показывают ветку empty, а перед повторной отрисовкой старые узлы списка нужно ____, иначе появятся дубли.',
                blanks: [
                  {
                    accepted: [
                      'машиной',
                      'машиной состояний',
                      'конечным автоматом',
                      'автоматом',
                      'набором',
                    ],
                    hint: 'Формализация «что сейчас происходит»',
                  },
                  {
                    accepted: [
                      'busy',
                    ],
                    hint: 'Атрибут занятости, латиницей',
                  },
                  {
                    accepted: [
                      'ok',
                    ],
                    hint: 'Два символа, латиницей',
                  },
                  {
                    accepted: [
                      'alert',
                    ],
                    hint: 'Роль, объявляющая сообщение немедленно',
                  },
                  {
                    accepted: [
                      'очистить',
                      'заменить',
                      'удалить',
                      'перерисовать',
                    ],
                    hint: 'Что сделать с прошлыми узлами',
                  },
                ],
                explanation: 'Состояния делают поведение предсказуемым: loading, error, empty и data взаимоисключающие. aria-busy сообщает о занятости области, response.ok отделяет HTTP-ошибки от успешных ответов, role="alert" объявляет ошибку немедленно. Старые узлы очищают через replaceChildren, иначе повторный рендер удвоит список.',
              },
            },
            {
              id: 'js-l12-s4',
              title: 'Базовые тесты интерфейса',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тесты интерфейса делят на два слоя. Чистые функции — валидация, формат, редьюсеры состояний — тестируют юнит-тестами без DOM. Для DOM берут jsdom и Testing Library: запросы по роли и тексту проверяют то, что видит пользователь, и не зависят от классов и структуры. Сетевые вызовы подменяют: vi.stubGlobal(\'fetch\', vi.fn()) или MSW; проверяют все три ветки — успех, HTTP-ошибку (ok: false) и сетевой сбой. Асинхронные состояния дожидаются через findBy* и waitFor, а не через таймеры.',
                },
                {
                  type: 'code',
                  lang: 'javascript',
                  code: 'import { it, expect, vi, beforeEach } from \'vitest\';\nimport { screen } from \'@testing-library/dom\';\nimport \'@testing-library/jest-dom/vitest\';\nimport { initOrders } from \'./orders.js\';\n\nbeforeEach(() => {\n  document.body.innerHTML = \'<ul id="items"></ul><p id="status" role="status"></p>\';\n  vi.restoreAllMocks();\n  vi.unstubAllGlobals();\n});\n\nit(\'рисует список из успешного ответа\', async () => {\n  vi.stubGlobal(\'fetch\', vi.fn().mockResolvedValue({\n    ok: true,\n    json: async () => [{ id: 1, title: \'Кофе\' }],\n  }));\n  await initOrders();\n  expect(await screen.findByRole(\'listitem\')).toHaveTextContent(\'Кофе\');\n});\n\nit(\'показывает ошибку при status 500\', async () => {\n  vi.stubGlobal(\'fetch\', vi.fn().mockResolvedValue({ ok: false, status: 500 }));\n  await initOrders();\n  expect(screen.getByRole(\'status\')).toHaveTextContent(\'Не удалось\');\n});',
                  caption: 'Мок fetch на две ветки: успех и HTTP-ошибка; проверка по роли и тексту.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: 'npm i -D vitest jsdom @testing-library/dom @testing-library/jest-dom\nnpx vitest run            # однократный прогон\nnpx vitest                # watch-режим\nnpx vitest run --coverage # отчёт о покрытии',
                },
                {
                  type: 'note',
                  text: 'Ошибки тестирования: проверять CSS-классы и структуру DOM вместо роли и текста; забыть await у findBy и получить ложноположительный результат; мокать внутреннюю реализацию вместо сетевого слоя; тестировать только успешную ветку. Хороший тест падает при реальной поломке и не падает при рефакторинге разметки.',
                },
              ],
            },
            {
              id: 'js-l12-s5',
              title: 'Практика: загрузка и рендер списка',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте loadItems: запрос к /api/items, проверка успешного ответа, aria-busy на контейнере, рендер пунктов через textContent и вывод ошибки в role="alert". Защититесь от XSS.',
                starterCode: 'const list = document.querySelector(\'#items\');\nconst alertBox = document.querySelector(\'#error\');\n\nexport async function loadItems() {\n  // TODO\n}\n',
                placeholder: 'list.setAttribute(\'aria-busy\', \'true\');\nconst res = await fetch(\'/api/items\');\nif (!res.ok) throw new Error(`HTTP ${res.status}`);',
                mustInclude: [
                  {
                    pattern: 'fetch\\(\\s*[\'"]/api/items[\'"]',
                    message: 'Выполните запрос к /api/items через fetch',
                  },
                  {
                    pattern: '\\.ok\\b',
                    message: 'Проверьте response.ok: HTTP-ошибка не отклоняет промис fetch',
                  },
                  {
                    pattern: 'await\\s+[\\w.$]+\\.json\\(\\)',
                    message: 'Разберите тело ответа через await res.json()',
                  },
                  {
                    pattern: 'createElement\\(\\s*[\'"]li[\'"]\\s*\\)',
                    message: 'Создавайте пункты через document.createElement(\'li\')',
                  },
                  {
                    pattern: 'textContent',
                    message: 'Вставляйте текст через textContent, а не innerHTML',
                  },
                  {
                    pattern: 'catch\\s*\\(',
                    message: 'Обработайте ошибку в try/catch, иначе сбой останется незамеченным',
                  },
                  {
                    pattern: 'aria-busy',
                    message: 'Пометьте контейнер aria-busy на время загрузки',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'innerHTML',
                    message: 'innerHTML с данными API открывает XSS: используйте textContent',
                  },
                  {
                    pattern: 'TODO',
                    message: 'Уберите TODO: функция должна быть реализована',
                  },
                ],
                explanation: 'Правильный порядок: пометить контейнер aria-busy, выполнить fetch, проверить res.ok и только затем разобрать json, очистить список через replaceChildren и создать li с textContent. Ошибка ловится в catch и выводится в role="alert", а aria-busy снимается в finally. innerHTML с данными API — путь к XSS.',
              },
            },

            {
              id: 'js-l12-s6',
              title: 'Защититесь от устаревшего ответа',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Пользователь быстро меняет фильтр, и старый fetch завершается позже нового. Какой механизм помогает отменить предыдущий запрос?',
                options: [
                  {
                    id: 'a',
                    text: 'AbortController'
                  },
                  {
                    id: 'b',
                    text: 'MutationObserver'
                  },
                  {
                    id: 'c',
                    text: 'localStorage'
                  },
                  {
                    id: 'd',
                    text: 'requestAnimationFrame'
                  }
                ],
                correct: [
                  'a'
                ],
                explanation: 'AbortController передаёт AbortSignal в fetch. При смене фильтра отмените предыдущий controller, чтобы устаревший ответ не перезаписал актуальное состояние.'
              }
            },
            {
              id: 'js-l12-s7',
              title: 'Сопоставьте состояния интерфейса',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте состояние и корректное поведение UI.',
                pairs: [
                  {
                    left: 'loading',
                    right: 'Показать индикатор и aria-busy'
                  },
                  {
                    left: 'error',
                    right: 'Показать безопасное сообщение и повтор'
                  },
                  {
                    left: 'empty',
                    right: 'Показать понятное пустое состояние'
                  },
                  {
                    left: 'success',
                    right: 'Отрисовать данные и снять busy'
                  }
                ],
                explanation: 'Явные состояния не позволяют одновременно показывать конфликтующие loading/error/data флаги.'
              }
            },
            {
              id: 'js-l12-s8',
              title: 'Код: делегирование событий',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Повесьте один обработчик на список и определяйте нажатую кнопку через closest().',
                starterCode: 'items.forEach(item => item.addEventListener("click", handler));',
                placeholder: 'list.addEventListener("click", event => { const button = event.target.closest("button[data-action]"); if (!button) return; handle(button.dataset.action); });',
                mustInclude: [
                  {
                    pattern: 'addEventListener\\s*\\(\\s*[\'"]click',
                    message: 'Повесьте обработчик click на общий контейнер'
                  },
                  {
                    pattern: 'closest\\s*\\(',
                    message: 'Найдите целевую кнопку через closest'
                  },
                  {
                    pattern: 'dataset\\.action',
                    message: 'Считайте действие из data-action'
                  }
                ],
                explanation: 'Делегирование работает для динамически добавленных дочерних элементов и уменьшает число обработчиков. Проверяйте, что найденная кнопка действительно находится внутри контейнера.'
              }
            },
            {
              id: 'js-l12-s9',
              title: 'Проверьте безопасный рендер',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие практики безопасны при выводе данных API в DOM?',
                options: [
                  {
                    id: 'a',
                    text: 'Использовать textContent для обычного текста'
                  },
                  {
                    id: 'b',
                    text: 'Вставлять непроверенные строки через innerHTML'
                  },
                  {
                    id: 'c',
                    text: 'Создавать DOM-узлы и задавать свойства отдельно'
                  },
                  {
                    id: 'd',
                    text: 'Проверять response.ok до разбора успешного ответа'
                  }
                ],
                correct: ['a', 'c', 'd'],
                explanation: 'textContent не интерпретирует строку как HTML. innerHTML для недоверенного ввода создаёт риск XSS; статус HTTP проверяется отдельно от сетевого исключения.'
              }
            },
            {
              id: 'js-l12-s10',
              title: 'Проверьте гонку запросов',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой объект передают в `fetch(url, { signal: ... })`, чтобы отменить запрос?',
                accepted: [
                  'AbortSignal',
                  'signal'
                ],
                placeholder: 'AbortSignal',
                hint: 'Его создаёт AbortController.',
                explanation: '`controller.signal` передаётся в fetch, а `controller.abort()` инициирует отмену.'
              }
            },
          ],
        },
      ],
    }],
};

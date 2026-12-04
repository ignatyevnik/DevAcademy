import type { Course } from './types';

export const storageFilesystemsCourse: Course = {
  "slug": "storage-filesystems",
  "title": "Диски, файловые системы и монтирование",
  "subtitle": "От /dev/sda и GPT до ext4, XFS, Btrfs, fstab, LVM, RAID и LUKS",
  "description": "Практический курс про хранение данных в Linux: как ядро видит диски и разделы, чем отличаются MBR и GPT, как устроены ext4, XFS, Btrfs, ZFS, FAT/exFAT и NTFS, как создать файловую систему и безопасно смонтировать её через fstab. Разберём LVM, RAID, LUKS, swap, SMART, диагностику «диск заполнен», производительность и бэкапы. Много команд и реальных сценариев.",
  "level": "Средний",
  "tags": [
    "Linux",
    "Диски",
    "Файловые системы",
    "Storage",
    "DevOps"
  ],
  "accent": "#0EA5E9",
  "icon": "linux",
  "outcomes": [
    "Читать вывод lsblk, blkid, findmnt, df и понимать, что происходит с дисками",
    "Размечать диски через GPT/MBR и осознанно выбирать файловую систему",
    "Создавать ext4, XFS или Btrfs, проверять и восстанавливать ФС",
    "Монтировать разделы вручную и через /etc/fstab, не ломая загрузку",
    "Настраивать LVM, RAID, swap и шифрование LUKS",
    "Диагностировать переполнение диска, inode и ошибки монтирования",
    "Следить за здоровьем SSD/HDD через SMART и fstrim",
    "Делать резервные копии и планировать расширение хранилища"
  ],
  "requirements": [
    "Базовое знакомство с Linux и терминалом",
    "Понимание файлов и каталогов, прав доступа",
    "Для опасных операций — виртуалка или тестовый диск, а не рабочий сервер"
  ],
  "modules": [
    {
      "id": "storage-m1",
      "title": "Диски и разделы",
      "lessons": [
        {
          "id": "storage-l1",
          "title": "Как Linux видит диски",
          "minutes": 25,
          "steps": [
            {
              "id": "storage-l1-s1",
              "title": "Блочные устройства и их имена",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Для Linux диск — это блочное устройство: к нему можно обращаться кусками фиксированного размера. Файлы устройств лежат в /dev. По имени можно понять тип подключения: sda — SATA/SCSI/USB, vda — virtio в виртуалке, nvme0n1 — NVMe, mmcblk0 — SD-карта, loop0 — образ файла."
                },
                {
                  "type": "p",
                  "text": "Цифры после имени — разделы. У sda это sda1, sda2; у NVMe — nvme0n1p1, nvme0n1p2. Буква не гарантирует порядок навсегда: после переподключения диск может стать sdb вместо sda. Поэтому в fstab используют UUID или labels, а не /dev/sdX."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "lsblk\nlsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS\nlsblk -f\nblkid\nsudo parted -l",
                  "caption": "Первые команды для дисков"
                },
                {
                  "type": "note",
                  "text": "Не запускайте mkfs, fdisk или dd на устройстве, в котором не уверены. Ошибка на /dev/sda может уничтожить загрузчик и данные. Сначала проверяйте lsblk и blkid."
                }
              ]
            },
            {
              "id": "storage-l1-s2",
              "title": "Разделы: MBR и GPT",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Раздел — это участок диска с собственной таблицей границ. MBR (Master Boot Record) появился вместе с IBM PC: до четырёх основных разделов, адресация до 2 ТиБ, загрузка через BIOS. GPT (GUID Partition Table) поддерживает до 128 разделов, диски больше 2 ТиБ и загрузку UEFI; для совместимости в начале диска лежит защитный MBR."
                },
                {
                  "type": "table",
                  "head": [
                    "Свойство",
                    "MBR",
                    "GPT"
                  ],
                  "rows": [
                    [
                      "Максимум разделов",
                      "4 основных (или расширенный)",
                      "128 по умолчанию"
                    ],
                    [
                      "Размер диска",
                      "до 2 ТиБ",
                      "практически без ограничений"
                    ],
                    [
                      "Загрузка",
                      "BIOS/CSM",
                      "UEFI (и BIOS через CSM)"
                    ],
                    [
                      "Резервная копия",
                      "нет",
                      "основная и резервная таблицы"
                    ],
                    [
                      "Идентификаторы",
                      "номера",
                      "GUID разделов"
                    ]
                  ],
                  "caption": "MBR против GPT"
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo fdisk -l\nsudo parted /dev/sdb print\nsudo sgdisk -p /dev/sdb      # GPT\nsudo gdisk /dev/sdb           # интерактивно",
                  "caption": "Просмотр таблицы разделов"
                },
                {
                  "type": "p",
                  "text": "Создание разделов — отдельная операция, которая меняет таблицу. fdisk и parted умеют и MBR, и GPT; gdisk/sgdisk работают только с GPT. После записи таблицы ядро может не увидеть изменения сразу: помогает partprobe /dev/sdb или переподключение."
                },
                {
                  "type": "note",
                  "text": "Раздел — ещё не файловая система. После разметки нужно создать ФС (mkfs) и смонтировать её."
                }
              ]
            },
            {
              "id": "storage-l1-s3",
              "title": "Проверка: диски и разделы",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "nvme0n1p1 — первый раздел NVMe-диска"
                  },
                  {
                    "id": "b",
                    "text": "Имя /dev/sda навсегда закреплено за конкретным диском"
                  },
                  {
                    "id": "c",
                    "text": "GPT поддерживает диски больше 2 ТиБ"
                  },
                  {
                    "id": "d",
                    "text": "MBR по умолчанию поддерживает 128 разделов"
                  },
                  {
                    "id": "e",
                    "text": "lsblk показывает дерево дисков и разделов"
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "e"
                ],
                "explanation": "Буквы sd могут меняться после переподключения, поэтому нужны UUID. GPT рассчитан на большие диски и много разделов; MBR ограничен четырьмя основными и 2 ТиБ. lsblk показывает структуру блок-устройств."
              }
            },
            {
              "id": "storage-l1-s4",
              "title": "Размеры, секторы и выравнивание",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Диск делится на секторы. Исторически это 512 байт, у современных дисков часто 4096 байт (4Kn) или 512e — 512-байтные секторы поверх физических 4096. Неправильное выравнивание разделов заставляет один логический блок пересекать два физических сектора и снижает производительность."
                },
                {
                  "type": "p",
                  "text": "Современные parted и fdisk выравнивают разделы автоматически по границам 1 МиБ. Если вы вручную задаёте секторы, используйте значения, кратные 2048 (для 512-байтных секторов) или 256 (для 4K). Проверить можно через parted print free и lsblk -t."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "lsblk -t                 # topology: секторы, выравнивание\nsudo blockdev --getss /dev/sdb   # логический размер сектора\nsudo blockdev --getpbsz /dev/sdb # физический размер\nsudo hdparm -I /dev/sda | grep -i sector",
                  "caption": "Секторы и выравнивание"
                },
                {
                  "type": "p",
                  "text": "SSD и NVMe требуют TRIM, чтобы контроллер знал об удалённых блоках. Об этом позже; сейчас важно запомнить: не создавайте разделы «на глаз» без выравнивания."
                }
              ]
            },
            {
              "id": "storage-l1-s5",
              "title": "Проверка: команды",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду, которая покажет диски, их размеры, типы, файловые системы и точки монтирования.",
                "starterCode": "# одна команда lsblk\n",
                "mustInclude": [
                  {
                    "pattern": "^lsblk\\b",
                    "message": "Начните с lsblk."
                  },
                  {
                    "pattern": "-[a-zA-Z]*f",
                    "message": "Добавьте -f, чтобы показать ФС и UUID."
                  }
                ],
                "explanation": "Подойдёт lsblk -f. Она показывает дерево устройств, размер, тип, FSTYPE, UUID и точку монтирования. Для более подробного вывода используйте lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS."
              }
            }
          ]
        },
        {
          "id": "storage-l2",
          "title": "Что такое файловая система",
          "minutes": 25,
          "steps": [
            {
              "id": "storage-l2-s1",
              "title": "Зачем нужна ФС",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Файловая система превращает сырое блочное устройство в имена, каталоги, файлы и права. Она хранит метаданные: какие блоки заняты, кто владелец, когда файл менялся. Без ФС диск — это просто последовательность байтов, в которой никто не найдёт границы файлов."
                },
                {
                  "type": "p",
                  "text": "У ext4 есть суперблок с описанием ФС, inode — запись с метаданными файла (права, размер, время, указатели на блоки), блоки данных и журнал. Inode не хранит имя: имя — это запись в каталоге, указывающая на inode. Поэтому жёсткая ссылка (hard link) — второе имя того же inode, а символическая ссылка — отдельный файл со строкой пути."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "df -hT\nfindmnt\nsudo dumpe2fs -h /dev/sdb1 | head -30   # ext4 superblock\nstat /etc/hosts                       # inode, права, размер\nls -li /etc/hosts                      # номер inode",
                  "caption": "Метаданные ФС"
                },
                {
                  "type": "note",
                  "text": "Файл может занимать 0 байт данных, но всё равно иметь inode. Переполнение inode — отдельная проблема: место есть, а новые файлы не создаются."
                }
              ]
            },
            {
              "id": "storage-l2-s2",
              "title": "Какие ФС бывают и зачем",
              "type": "theory",
              "blocks": [
                {
                  "type": "table",
                  "head": [
                    "ФС",
                    "Сильные стороны",
                    "Ограничения",
                    "Когда выбирать"
                  ],
                  "rows": [
                    [
                      "ext4",
                      "Проверенная, стабильная, умеет расти и сжиматься",
                      "Не любит очень большие ФС и параллельную запись",
                      "Универсальный выбор для сервера и дома"
                    ],
                    [
                      "XFS",
                      "Быстрая на больших файлах и параллельной записи",
                      "Не умеет уменьшаться",
                      "Базы, файловые хранилища, RHEL-инфраструктура"
                    ],
                    [
                      "Btrfs",
                      "Copy-on-write, снимки, сжатие, subvolumes, RAID",
                      "Сложнее в эксплуатации, свои нюансы",
                      "Снимки и гибкое управление данными"
                    ],
                    [
                      "ZFS",
                      "Целостность, снимки, RAIDZ, ARC",
                      "Лицензия CDDL, не входит в mainline Linux",
                      "NAS и большие пулы с защитой данных"
                    ],
                    [
                      "FAT32",
                      "Совместимость почти со всем",
                      "Файл до 4 ГБ, нет прав Unix",
                      "Флешки, SD-карты, прошивки"
                    ],
                    [
                      "exFAT",
                      "Большие файлы, кроссплатформенность",
                      "Нет журнала и прав Unix",
                      "Внешние диски для Windows/macOS"
                    ],
                    [
                      "NTFS",
                      "Windows, права, журнал",
                      "На Linux через ntfs3; не «родная» ФС",
                      "Диски, которые используются в Windows"
                    ],
                    [
                      "tmpfs",
                      "Скорость RAM, исчезает при перезагрузке",
                      "Тратит оперативную память",
                      "Временные файлы, /run"
                    ],
                    [
                      "overlay",
                      "Слои, copy-on-write",
                      "Не для долговременного хранения",
                      "Docker-образы и контейнеры"
                    ]
                  ],
                  "caption": "Выбор файловой системы"
                },
                {
                  "type": "p",
                  "text": "Нет «лучшей» ФС на все случаи. Для корня домашнего сервера обычно берут ext4 или XFS; для NAS с снимками — Btrfs или ZFS; для флешки — exFAT (если нужны большие файлы) или FAT32 (если нужна максимальная совместимость)."
                },
                {
                  "type": "note",
                  "text": "ФС — часть доверия к данным. Журнал помогает восстановиться после сбоя, но не заменяет бэкап. RAID и снимки — тоже не бэкап."
                }
              ]
            },
            {
              "id": "storage-l2-s3",
              "title": "Проверка: выбор ФС",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Почему FAT32 не подходит для файла размером 8 ГБ?",
                "options": [
                  {
                    "id": "a",
                    "text": "FAT32 не поддерживает файлы больше 4 ГБ"
                  },
                  {
                    "id": "b",
                    "text": "FAT32 работает только на Windows"
                  },
                  {
                    "id": "c",
                    "text": "FAT32 не умеет хранить каталоги"
                  },
                  {
                    "id": "d",
                    "text": "FAT32 требует LVM"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "В FAT32 размер файла ограничен 4 ГиБ минус 1 байт. Для больших файлов используют exFAT, NTFS или другую ФС. Совместимость — главный плюс FAT32, но не универсальность."
              }
            },
            {
              "id": "storage-l2-s4",
              "title": "Inode, журнал и снимки",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Inode хранит метаданные, но не имя. Команда df -i показывает, сколько inode занято. Если inode закончились, диск может быть заполнен мелкими файлами при свободном месте. Журнал (journal) в ext4/XFS записывает намерения до изменения данных, чтобы после сбоя не остаться с половиной операции."
                },
                {
                  "type": "p",
                  "text": "Btrfs и ZFS используют copy-on-write: новые данные пишутся в новые блоки, а снимок — это ссылка на согласованное состояние. Снимок мгновенный и дешёвый, но он не защищает от потери диска: он лежит на том же устройстве. Для защиты нужен второй носитель или удалённая копия."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "df -i\nsudo btrfs subvolume list /\nsudo btrfs filesystem df /\nsudo zfs list\nsudo zfs snapshot tank/data@before-upgrade",
                  "caption": "Inode и снимки"
                },
                {
                  "type": "p",
                  "text": "Снимки удобны перед обновлением: если что-то пошло не так, можно вернуться. Но снимок не заменяет резервную копию: при отказе диска пропадут и данные, и снимки."
                }
              ]
            },
            {
              "id": "storage-l2-s5",
              "title": "Проверка: метаданные",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "Inode хранит права, размер и время файла"
                  },
                  {
                    "id": "b",
                    "text": "Inode хранит имя файла"
                  },
                  {
                    "id": "c",
                    "text": "df -i показывает использование inode"
                  },
                  {
                    "id": "d",
                    "text": "Снимок Btrfs/ZFS защищает от отказа диска"
                  },
                  {
                    "id": "e",
                    "text": "ext4 и XFS используют журналирование"
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "e"
                ],
                "explanation": "Имя хранится в каталоге, а не в inode. Снимок лежит на том же пуле и не спасает от физического отказа — нужен бэкап. df -i показывает inode, журнал помогает восстановлению после сбоя."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "storage-m2",
      "title": "Создание и монтирование",
      "lessons": [
        {
          "id": "storage-l3",
          "title": "Создание файловой системы",
          "minutes": 25,
          "steps": [
            {
              "id": "storage-l3-s1",
              "title": "mkfs и выбор параметров",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "mkfs создаёт файловую систему на разделе или целом диске. Это разрушительная операция: все прежние данные и подписи ФС исчезнут. Перед запуском проверьте устройство через lsblk и blkid, а на тестовой машине убедитесь, что выбрали правильный диск."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo wipefs -a /dev/sdb1          # убрать старые подписи\nsudo mkfs.ext4 -L data /dev/sdb1\nsudo mkfs.xfs -f -L data /dev/sdb1\nsudo mkfs.btrfs -L data /dev/sdb1\nsudo mkfs.exfat -n data /dev/sdb1",
                  "caption": "Создание ФС"
                },
                {
                  "type": "table",
                  "head": [
                    "Команда",
                    "ФС",
                    "Особенность"
                  ],
                  "rows": [
                    [
                      "mkfs.ext4",
                      "ext4",
                      "Универсально, можно уменьшать через resize2fs"
                    ],
                    [
                      "mkfs.xfs",
                      "XFS",
                      "Не уменьшается; для роста — xfs_growfs"
                    ],
                    [
                      "mkfs.btrfs",
                      "Btrfs",
                      "Subvolumes, снимки, сжатие"
                    ],
                    [
                      "mkfs.exfat",
                      "exFAT",
                      "Флешки и внешние диски"
                    ],
                    [
                      "mkswap",
                      "swap",
                      "Не ФС для файлов, а область подкачки"
                    ]
                  ],
                  "caption": "Что чем создаётся"
                },
                {
                  "type": "p",
                  "text": "Параметры вроде -L задают метку. Метка удобна человеку, но UUID надёжнее для fstab: метки могут совпасть, UUID уникален. Посмотреть их можно через blkid."
                }
              ]
            },
            {
              "id": "storage-l3-s2",
              "title": "UUID, labels и проверка",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "UUID — уникальный идентификатор файловой системы, который создаётся при mkfs. В /etc/fstab используют UUID=..., потому что /dev/sdX может измениться. blkid показывает UUID, TYPE и LABEL; lsblk -f делает то же в виде дерева."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo blkid /dev/sdb1\nsudo blkid -s UUID -o value /dev/sdb1\nlsblk -f\nsudo tune2fs -l /dev/sdb1 | grep -E \"Filesystem UUID|Filesystem state\"",
                  "caption": "UUID и состояние ext4"
                },
                {
                  "type": "p",
                  "text": "Проверка ФС — отдельная операция. ext4 проверяют e2fsck, XFS — xfs_repair, Btrfs — btrfs check. Проверять нужно только отмонтированную ФС: на смонтированной можно получить ложные ошибки и повредить данные."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo umount /mnt/data\nsudo e2fsck -f /dev/sdb1\nsudo xfs_repair -n /dev/sdb1   # только проверка\nsudo btrfs check --readonly /dev/sdb1",
                  "caption": "Проверка ФС"
                },
                {
                  "type": "note",
                  "text": "e2fsck без -f может ничего не делать, если ФС помечена как clean. XFS не проверяют на смонтированной ФС. Всегда сначала umount."
                }
              ]
            },
            {
              "id": "storage-l3-s3",
              "title": "Проверка: mkfs и UUID",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Почему в /etc/fstab лучше указывать UUID, а не /dev/sdb1?",
                "options": [
                  {
                    "id": "a",
                    "text": "UUID уникален и не меняется при переподключении диска"
                  },
                  {
                    "id": "b",
                    "text": "UUID работает только для ext4"
                  },
                  {
                    "id": "c",
                    "text": "С /dev/sdb1 нельзя монтировать"
                  },
                  {
                    "id": "d",
                    "text": "UUID ускоряет диск в два раза"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "Имена /dev/sdX зависят от порядка обнаружения. UUID привязан к ФС и остаётся тем же при подключении в другой порт. Labels удобны, но не гарантируют уникальность."
              }
            },
            {
              "id": "storage-l3-s4",
              "title": "Размер, резерв и рост",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "ext4 резервирует примерно 5% блоков для root, чтобы система оставалась работоспособной при заполнении диска. Для большого раздела данных резерв можно уменьшить: tune2fs -m 1 /dev/sdb1. Но не ставьте 0 на корневом разделе."
                },
                {
                  "type": "p",
                  "text": "После увеличения раздела или логического тома ФС нужно расширить. ext4 — resize2fs, XFS — xfs_growfs, Btrfs — btrfs filesystem resize. Уменьшение XFS и Btrfs ограничено; ext4 уменьшать можно только после e2fsck и при свободном месте."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo tune2fs -m 1 /dev/sdb1\nsudo resize2fs /dev/sdb1\nsudo xfs_growfs /mnt/data\nsudo btrfs filesystem resize max /mnt/data",
                  "caption": "Расширение и резерв"
                },
                {
                  "type": "p",
                  "text": "Перед изменением размера сделайте бэкап. Операции с ФС прерывать нельзя: питание, отключение диска или Ctrl+C посреди resize могут стоить данных."
                }
              ]
            },
            {
              "id": "storage-l3-s5",
              "title": "Проверка: команды",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду создания ext4 с меткой data на разделе /dev/sdb1.",
                "starterCode": "# mkfs\n",
                "mustInclude": [
                  {
                    "pattern": "mkfs\\.ext4\\b",
                    "message": "Используйте mkfs.ext4."
                  },
                  {
                    "pattern": "-L\\s+data\\b",
                    "message": "Задайте метку через -L data."
                  },
                  {
                    "pattern": "/dev/sdb1\\b",
                    "message": "Укажите раздел /dev/sdb1."
                  }
                ],
                "explanation": "Команда: sudo mkfs.ext4 -L data /dev/sdb1. Перед этим проверьте, что /dev/sdb1 — нужный раздел, и что на нём нет важных данных."
              }
            }
          ]
        },
        {
          "id": "storage-l4",
          "title": "mount и umount",
          "minutes": 30,
          "steps": [
            {
              "id": "storage-l4-s1",
              "title": "Ручное монтирование",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Файловая система становится доступной, когда её монтируют в каталог — точку монтирования. Каталог должен существовать. После mount содержимое точки монтирования заменяется содержимым ФС; старые файлы в каталоге не удаляются, но становятся не видны, пока ФС смонтирована."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo mkdir -p /mnt/data\nsudo mount /dev/sdb1 /mnt/data\nfindmnt /mnt/data\nmount | grep sdb1\nsudo umount /mnt/data",
                  "caption": "Монтирование и размонтирование"
                },
                {
                  "type": "p",
                  "text": "umount требует, чтобы никто не использовал ФС: ни shell с cwd внутри, ни редактор, ни процесс. Если пришло «target is busy», найдите процессы через lsof +f -- /mnt/data или fuser -vm /mnt/data. Не помогайте себе umount -l без понимания: ленивое размонтирование скрывает проблему."
                },
                {
                  "type": "note",
                  "text": "Точка монтирования не должна быть занята. Если смонтировать ФС поверх каталога с файлами, файлы не исчезнут, но будут скрыты до размонтирования."
                }
              ]
            },
            {
              "id": "storage-l4-s2",
              "title": "Опции mount",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Опции задают поведение ФС: ro — только чтение, rw — чтение и запись, noatime — не обновлять время доступа (полезно для SSD и серверов), nosuid/nodev/noexec — запретить опасные возможности, uid/gid/umask — права для FAT/exFAT/NTFS."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo mount -o ro /dev/sdb1 /mnt/data\nsudo mount -o remount,rw /mnt/data\nsudo mount -t ext4 -o noatime /dev/sdb1 /mnt/data\nsudo mount -o loop image.iso /mnt/iso\nsudo mount --bind /var/www /srv/www",
                  "caption": "Полезные варианты mount"
                },
                {
                  "type": "p",
                  "text": "remount меняет опции без размонтирования: удобно перевести ФС в ro для проверки или вернуть rw. bind mount повторяет каталог в другом месте; loop mount открывает образ файла как диск. Для ISO обычно достаточно mount -o loop."
                },
                {
                  "type": "table",
                  "head": [
                    "Опция",
                    "Что делает",
                    "Когда нужна"
                  ],
                  "rows": [
                    [
                      "ro",
                      "Только чтение",
                      "Восстановление, проверка, защита"
                    ],
                    [
                      "noatime",
                      "Не обновлять atime",
                      "SSD, серверы, меньше записи"
                    ],
                    [
                      "nosuid",
                      "Игнорировать suid",
                      "Съёмные носители"
                    ],
                    [
                      "nodev",
                      "Запретить устройства",
                      "Данные, флешки, chroot"
                    ],
                    [
                      "noexec",
                      "Запретить выполнение",
                      "Разделы с данными"
                    ],
                    [
                      "uid/gid",
                      "Владелец для FAT/NTFS",
                      "Флешки и внешние диски"
                    ]
                  ],
                  "caption": "Опции монтирования"
                }
              ]
            },
            {
              "id": "storage-l4-s3",
              "title": "Проверка: mount",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "Точка монтирования должна существовать до mount"
                  },
                  {
                    "id": "b",
                    "text": "umount сработает, даже если процесс использует каталог"
                  },
                  {
                    "id": "c",
                    "text": "noatime уменьшает количество записей метаданных"
                  },
                  {
                    "id": "d",
                    "text": "mount -o loop умеет открывать ISO-образ"
                  },
                  {
                    "id": "e",
                    "text": "После монтирования старые файлы в точке монтирования удаляются"
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "umount не сработает, пока ФС занята. Старые файлы в точке монтирования не удаляются, а скрываются. noatime полезен для SSD и серверов; loop mount открывает образы."
              }
            },
            {
              "id": "storage-l4-s4",
              "title": "findmnt и диагностика",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "findmnt показывает дерево монтирований и опции. Это удобнее, чем читать /proc/mounts: вывод структурирован, поддерживает фильтры по точке, устройству и типу ФС."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "findmnt\nfindmnt /mnt/data\nfindmnt --source /dev/sdb1\nfindmnt -t ext4\nfindmnt -o TARGET,SOURCE,FSTYPE,OPTIONS\ncat /proc/mounts | grep sdb1",
                  "caption": "Диагностика монтирования"
                },
                {
                  "type": "p",
                  "text": "Если ФС не монтируется, проверьте: существует ли точка, совпадает ли тип ФС, не занята ли точка, нет ли ошибок в dmesg, не помечен ли раздел как «грязный». Для ext4 помогает e2fsck, для XFS — xfs_repair."
                },
                {
                  "type": "note",
                  "text": "dmesg — первый друг при ошибках ввода-вывода. Ошибки I/O, badblocks и timeout могут означать умирающий диск, а не ошибку mount."
                }
              ]
            },
            {
              "id": "storage-l4-s5",
              "title": "Проверка: диагностика",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду, которая покажет все монтирования в виде таблицы с колонками TARGET, SOURCE, FSTYPE и OPTIONS.",
                "starterCode": "# findmnt\n",
                "mustInclude": [
                  {
                    "pattern": "^findmnt\\b",
                    "message": "Используйте findmnt."
                  },
                  {
                    "pattern": "-o\\s+",
                    "message": "Укажите колонки через -o."
                  },
                  {
                    "pattern": "TARGET",
                    "message": "Добавьте TARGET."
                  },
                  {
                    "pattern": "OPTIONS",
                    "message": "Добавьте OPTIONS."
                  }
                ],
                "explanation": "Подойдёт findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS. Без фильтров команда покажет все точки монтирования; фильтр по точке — findmnt /mnt/data."
              }
            }
          ]
        },
        {
          "id": "storage-l5",
          "title": "fstab и автомонтирование",
          "minutes": 30,
          "steps": [
            {
              "id": "storage-l5-s1",
              "title": "Шесть полей fstab",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "/etc/fstab говорит системе, что монтировать при загрузке. В строке шесть полей: устройство (UUID=...), точка монтирования, тип ФС, опции, dump (обычно 0) и pass (порядок fsck: 0 — не проверять, 1 — корень, 2 — остальные)."
                },
                {
                  "type": "code",
                  "lang": "text",
                  "code": "# <device> <mountpoint> <type> <options> <dump> <pass>\nUUID=1234-abcd /mnt/data ext4 defaults,noatime,nofail 0 2",
                  "caption": "Строка fstab"
                },
                {
                  "type": "p",
                  "text": "UUID берите из blkid. Опция nofail позволяет загрузиться, даже если диск не подключён; без неё отсутствующий диск может увести систему в emergency mode. Для сетевых ФС добавляют _netdev и x-systemd.automount."
                },
                {
                  "type": "list",
                  "items": [
                    "defaults — набор rw,suid,dev,exec,auto,nouser,async.",
                    "noatime — не писать время доступа.",
                    "nofail — не блокировать загрузку при отсутствии устройства.",
                    "ro — только чтение.",
                    "x-systemd.automount — монтировать по первому обращению.",
                    "uid/gid — владелец для FAT/exFAT."
                  ]
                },
                {
                  "type": "note",
                  "text": "Ошибка в fstab может сделать систему незагружаемой. Перед перезагрузкой проверяйте mount -a и держите запасной вход в систему."
                }
              ]
            },
            {
              "id": "storage-l5-s2",
              "title": "Проверка fstab без перезагрузки",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "После правки fstab выполните mount -a. Если ошибок нет, все записи корректны. Если команда ругается — исправьте строку до перезагрузки. Для проверки конкретной записи используйте mount /mnt/data или systemd-analyze verify."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo cp /etc/fstab /etc/fstab.bak\nsudo mount -a\nfindmnt --verify\nfindmnt /mnt/data\nsudo systemctl daemon-reload",
                  "caption": "Проверка fstab"
                },
                {
                  "type": "p",
                  "text": "Если система уже не загружается, помогает emergency mode: войдите в консоль, смонтируйте корень в rw, исправьте fstab или загрузитесь с параметром systemd.unit=rescue.target. Не паникуйте: файлы целы, проблема в строке."
                },
                {
                  "type": "note",
                  "text": "Резервная копия fstab перед правкой — привычка, которая экономит вечер. /etc/fstab.bak легко вернуть через cp."
                }
              ]
            },
            {
              "id": "storage-l5-s3",
              "title": "Проверка: fstab",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Зачем в fstab добавляют nofail?",
                "options": [
                  {
                    "id": "a",
                    "text": "Чтобы система загрузилась, даже если диск не подключён"
                  },
                  {
                    "id": "b",
                    "text": "Чтобы диск монтировался быстрее"
                  },
                  {
                    "id": "c",
                    "text": "Чтобы отключить проверку ФС"
                  },
                  {
                    "id": "d",
                    "text": "Чтобы разрешить монтирование обычным пользователям"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "nofail говорит systemd не считать отсутствие устройства критической ошибкой. Без nofail отсутствующий диск может привести к emergency mode. Для сетевых ФС также нужен _netdev."
              }
            },
            {
              "id": "storage-l5-s4",
              "title": "systemd mount units и automount",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Современный systemd умеет монтировать ФС через .mount и .automount units. Они полезны, когда нужен контроль зависимостей, таймаутов и монтирование по требованию. Для обычного диска достаточно fstab; для сетевой ФС или редкого архива — automount."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "systemctl list-units --type=mount\nsystemctl status mnt-data.mount\nsudo systemctl daemon-reload\nsudo systemctl restart remote-fs.target\nfindmnt /mnt/data",
                  "caption": "systemd и монтирование"
                },
                {
                  "type": "p",
                  "text": "Имя unit для /mnt/data — mnt-data.mount: путь превращается в имя, слэши заменяются дефисами. Автомонтирование можно включить через x-systemd.automount в fstab: каталог появится при первом обращении."
                },
                {
                  "type": "note",
                  "text": "systemd не любит ручные mount поверх своих unit. Если ФС уже смонтирована вручную, остановите unit или размонтируйте, прежде чем запускать systemd-монтирование."
                }
              ]
            },
            {
              "id": "storage-l5-s5",
              "title": "Проверка: automount",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "mount -a проверяет все записи fstab"
                  },
                  {
                    "id": "b",
                    "text": "x-systemd.automount монтирует ФС при первом обращении"
                  },
                  {
                    "id": "c",
                    "text": "Ошибка в fstab никогда не влияет на загрузку"
                  },
                  {
                    "id": "d",
                    "text": "nofail полезен для внешних дисков"
                  },
                  {
                    "id": "e",
                    "text": "Перед правкой fstab полезно сделать резервную копию"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d",
                  "e"
                ],
                "explanation": "Ошибка в fstab может привести к emergency mode. mount -a и findmnt --verify помогают проверить записи до перезагрузки; nofail и x-systemd.automount делают монтирование безопаснее."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "storage-m3",
      "title": "Диагностика и продвинутые схемы",
      "lessons": [
        {
          "id": "storage-l6",
          "title": "Диск заполнен: что делать",
          "minutes": 25,
          "steps": [
            {
              "id": "storage-l6-s1",
              "title": "Сначала измерьте, потом удаляйте",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "«Диск заполнен» — не всегда значит «закончилось место». Причины: файлы, inode, удалённые открытые файлы, зарезервированные блоки, журналы, снимки, Docker-слои. Начните с df -hT и df -i, затем ищите крупные каталоги через du."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "df -hT\ndf -i\nsudo du -xhd1 / | sort -h | tail -20\nsudo du -xhd1 /var | sort -h | tail -20\nsudo ncdu /var",
                  "caption": "Где занято место"
                },
                {
                  "type": "p",
                  "text": "du считает файлы, но не видит удалённые файлы, которые ещё открыты процессом. Если df показывает занятость, а du — нет, ищите через lsof +L1: процесс держит удалённый файл, и место не освобождается до закрытия."
                },
                {
                  "type": "note",
                  "text": "Не удаляйте файлы из /var/log наугад. Сначала проверьте logrotate и journalctl --disk-usage. Ротация логов — процесс, а не разовая чистка."
                }
              ]
            },
            {
              "id": "storage-l6-s2",
              "title": "Inode и удалённые файлы",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Если df -i показывает 100% IUse, новые файлы не создаются, хотя место есть. Это типично для почтовых очередей, кэшей и миллионов мелких файлов. Решение — найти каталог с миллионами файлов и почистить/перестроить хранилище."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "df -i\nsudo find /var -xdev -type f | wc -l\nsudo find /var/spool -xdev -type f -printf \"%h\\n\" | sort | uniq -c | sort -nr | head\nsudo lsof +L1 | head",
                  "caption": "Inode и открытые удалённые файлы"
                },
                {
                  "type": "p",
                  "text": "Удалённый файл исчезает из каталога, но занимает блоки, пока его держит процесс. Перезапуск процесса освобождает место. Иногда помогает truncate /proc/<pid>/fd/<fd> — но только если понимаете, что делаете."
                },
                {
                  "type": "p",
                  "text": "Резерв ext4 (5%) может выглядеть как «пропавшее» место. tune2fs -l покажет Reserved block count. Для раздела данных резерв уменьшают до 1%, для корня оставляют."
                }
              ]
            },
            {
              "id": "storage-l6-s3",
              "title": "Проверка: переполнение",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие причины могут дать «диск заполнен», хотя du показывает мало места?",
                "options": [
                  {
                    "id": "a",
                    "text": "Удалённый файл, который держит процесс"
                  },
                  {
                    "id": "b",
                    "text": "Закончились inode"
                  },
                  {
                    "id": "c",
                    "text": "Резервные блоки ext4 для root"
                  },
                  {
                    "id": "d",
                    "text": "Слишком быстрый интернет"
                  },
                  {
                    "id": "e",
                    "text": "Снимки Btrfs/ZFS"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c",
                  "e"
                ],
                "explanation": "du не видит удалённые открытые файлы и снимки; inode и резерв блоков тоже влияют. Скорость интернета к заполнению диска отношения не имеет."
              }
            },
            {
              "id": "storage-l6-s4",
              "title": "Когда диск умирает",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Ошибки ввода-вывода, зависания, рост времени отклика и SMART-предупреждения — сигналы проблемы. Проверьте dmesg на I/O error, smartctl -a на Reallocated_Sector_Ct, Pending_Sector, Media_Wearout. Для NVMe — nvme smart-log."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo dmesg -T --level=err,warn | tail -50\nsudo smartctl -a /dev/sda\nsudo smartctl -t short /dev/sda\nsudo nvme smart-log /dev/nvme0n1\nsudo smartctl -x /dev/sda | grep -i \"temperature\\|wear\"",
                  "caption": "Здоровье диска"
                },
                {
                  "type": "p",
                  "text": "SMART не гарантирует внезапную смерть, но помогает планировать замену. При первых признаках сыпящихся секторов сделайте копию данных, а не «ещё один бэкап на этот же диск»."
                },
                {
                  "type": "note",
                  "text": "RAID не спасает от всех отказов: он защищает от смерти одного диска, но не от удаления файла, шифровальщика или ошибки ФС. Бэкап обязателен."
                }
              ]
            },
            {
              "id": "storage-l6-s5",
              "title": "Проверка: диагностика",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите команду, которая покажет использование inode на всех файловых системах.",
                "starterCode": "# df\n",
                "mustInclude": [
                  {
                    "pattern": "^df\\b",
                    "message": "Используйте df."
                  },
                  {
                    "pattern": "-i",
                    "message": "Добавьте -i."
                  }
                ],
                "explanation": "df -i показывает inode: всего, использовано, свободно. Если IUse 100%, новые файлы не создадутся даже при свободном месте."
              }
            }
          ]
        },
        {
          "id": "storage-l7",
          "title": "LVM и RAID",
          "minutes": 30,
          "steps": [
            {
              "id": "storage-l7-s1",
              "title": "LVM: гибкое управление томами",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "LVM добавляет слой между дисками и ФС. Физические тома (PV) объединяются в группу томов (VG), внутри которой создаются логические тома (LV). ФС создаётся на LV; его можно расширять, добавляя диски в VG, без переразметки."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo pvcreate /dev/sdb /dev/sdc\nsudo vgcreate data /dev/sdb /dev/sdc\nsudo lvcreate -L 100G -n files data\nsudo mkfs.ext4 /dev/data/files\nsudo lvextend -L +50G /dev/data/files\nsudo resize2fs /dev/data/files",
                  "caption": "LVM: от диска до ФС"
                },
                {
                  "type": "table",
                  "head": [
                    "Уровень",
                    "Команда",
                    "Смысл"
                  ],
                  "rows": [
                    [
                      "PV",
                      "pvcreate, pvs",
                      "Диск или раздел в LVM"
                    ],
                    [
                      "VG",
                      "vgcreate, vgs",
                      "Пул места из PV"
                    ],
                    [
                      "LV",
                      "lvcreate, lvs",
                      "Логический том под ФС"
                    ],
                    [
                      "ФС",
                      "mkfs, resize2fs/xfs_growfs",
                      "Файловая система на LV"
                    ]
                  ],
                  "caption": "Три уровня LVM"
                },
                {
                  "type": "p",
                  "text": "LVM удобен для серверов: можно добавить диск, расширить VG, увеличить LV и ФС. Но LVM не заменяет RAID: если диск умрёт, данные на нём пропадут. Для отказоустойчивости LVM ставят поверх RAID или используют зеркалирование."
                }
              ]
            },
            {
              "id": "storage-l7-s2",
              "title": "RAID: отказоустойчивость",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "RAID объединяет диски для скорости или защиты. RAID 0 — полоса без защиты; RAID 1 — зеркало; RAID 5 — чётность и один диск защиты; RAID 6 — два; RAID 10 — зеркало + полоса. Для загрузочных серверов чаще берут RAID 1 или 10, для больших массивов — RAID 6/10 в зависимости от задач."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc\ncat /proc/mdstat\nsudo mdadm --detail /dev/md0\nsudo mdadm --fail /dev/md0 /dev/sdb\nsudo mdadm --remove /dev/md0 /dev/sdb\nsudo mdadm --add /dev/md0 /dev/sdd",
                  "caption": "MD RAID"
                },
                {
                  "type": "p",
                  "text": "RAID защищает от отказа диска, но не от логических ошибок. Если ФС повреждена или файл удалён, RAID послушно запишет это на все диски. Нужны снимки и бэкапы."
                },
                {
                  "type": "note",
                  "text": "Не собирайте RAID на USB-хабах и дешёвых контроллерах без понимания очередей и кэша. И проверяйте, что диски действительно разные, а не разделы одного устройства."
                }
              ]
            },
            {
              "id": "storage-l7-s3",
              "title": "Проверка: LVM/RAID",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Что произойдёт, если в RAID 1 выйдет из строя один диск?",
                "options": [
                  {
                    "id": "a",
                    "text": "Данные останутся доступны с зеркала, но защита пропадёт до замены диска"
                  },
                  {
                    "id": "b",
                    "text": "Все данные немедленно исчезнут"
                  },
                  {
                    "id": "c",
                    "text": "RAID автоматически станет RAID 0"
                  },
                  {
                    "id": "d",
                    "text": "Файловая система перестанет поддерживать ext4"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "RAID 1 хранит копию на каждом диске. При отказе одного данные читаются с другого, но массив в деградированном состоянии: второй отказ приведёт к потере. Нужно заменить диск и восстановить зеркало."
              }
            },
            {
              "id": "storage-l7-s4",
              "title": "Снимки LVM",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "LVM умеет делать снимки логических томов. Снимок — это копия состояния на момент создания; изменения оригинала пишутся в отдельную область copy-on-write. Снимок удобен для бэкапа «на горячую» и тестовых копий."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo lvcreate --size 10G --snapshot --name files-snap /dev/data/files\nsudo lvs\nsudo mkdir -p /mnt/snap\nsudo mount -o ro /dev/data/files-snap /mnt/snap\nsudo umount /mnt/snap\nsudo lvremove /dev/data/files-snap",
                  "caption": "Снимок LVM"
                },
                {
                  "type": "p",
                  "text": "Снимок не бесконечен: если изменения превысят его размер, снимок станет невалидным. Для снимков выделяйте запас и следите за lvs. Для Btrfs/ZFS снимки дешевле и делаются на уровне ФС."
                }
              ]
            },
            {
              "id": "storage-l7-s5",
              "title": "Проверка: снимки",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "LVM позволяет расширять LV и ФС без переразметки"
                  },
                  {
                    "id": "b",
                    "text": "RAID 1 хранит две копии данных"
                  },
                  {
                    "id": "c",
                    "text": "RAID заменяет резервное копирование"
                  },
                  {
                    "id": "d",
                    "text": "Снимок LVM может стать невалидным, если изменения превысили его размер"
                  },
                  {
                    "id": "e",
                    "text": "XFS можно уменьшить так же просто, как ext4"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d"
                ],
                "explanation": "RAID не заменяет бэкап. XFS не умеет уменьшаться. LVM расширяет тома, а снимок требует запаса места под изменения."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "storage-m4",
      "title": "Безопасность, обслуживание и практика",
      "lessons": [
        {
          "id": "storage-l8",
          "title": "Шифрование и swap",
          "minutes": 25,
          "steps": [
            {
              "id": "storage-l8-s1",
              "title": "LUKS: шифрование диска",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "LUKS шифрует блочное устройство целиком. При загрузке вы вводите пароль или подключаете ключ, создаётся расшифрованное устройство /dev/mapper/..., на котором лежит ФС. Без ключа данные выглядят как случайный шум."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo cryptsetup luksFormat /dev/sdb1\nsudo cryptsetup luksOpen /dev/sdb1 data_crypt\nsudo mkfs.ext4 /dev/mapper/data_crypt\nsudo mount /dev/mapper/data_crypt /mnt/data\nsudo cryptsetup luksClose data_crypt",
                  "caption": "LUKS: создание и открытие"
                },
                {
                  "type": "p",
                  "text": "Для автомонтирования при загрузке используется /etc/crypttab и ключ в защищённом месте. Пароль в интерактивном режиме подходит для ноутбука; сервер чаще использует ключ-файл или TPM/сетевую разблокировку."
                },
                {
                  "type": "note",
                  "text": "Заголовок LUKS хранит ключевые слоты. Резервная копия заголовка (cryptsetup luksHeaderBackup) может спасти данные, если заголовок повреждён. Храните её отдельно и защищённо."
                }
              ]
            },
            {
              "id": "storage-l8-s2",
              "title": "Swap: подкачка и zram",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Swap — область на диске или в файле, куда система выгружает неактивные страницы памяти. Это не «дополнительная RAM»: диск в сотни раз медленнее. Swap нужен для защиты от OOM при пиках и для гибернации."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo fallocate -l 4G /swapfile\nsudo chmod 600 /swapfile\nsudo mkswap /swapfile\nsudo swapon /swapfile\nswapon --show\nfree -h\n# /etc/fstab: /swapfile none swap sw 0 0",
                  "caption": "Swap-файл"
                },
                {
                  "type": "p",
                  "text": "zram создаёт сжатый swap в оперативной памяти. Он полезен на маломощных устройствах и в контейнерах, но не спасает от нехватки RAM: сжатые страницы всё равно занимают память."
                },
                {
                  "type": "note",
                  "text": "swap на SSD увеличивает износ, но при правильном vm.swappiness и достаточной RAM это не катастрофа. Для сервера важнее мониторинг и лимиты памяти."
                }
              ]
            },
            {
              "id": "storage-l8-s3",
              "title": "Проверка: LUKS и swap",
              "type": "quiz",
              "quiz": {
                "kind": "single",
                "question": "Что появится после cryptsetup luksOpen /dev/sdb1 data_crypt?",
                "options": [
                  {
                    "id": "a",
                    "text": "Расшифрованное устройство /dev/mapper/data_crypt"
                  },
                  {
                    "id": "b",
                    "text": "Автоматически смонтированная ФС"
                  },
                  {
                    "id": "c",
                    "text": "Новый раздел /dev/sdb2"
                  },
                  {
                    "id": "d",
                    "text": "Резервная копия данных"
                  }
                ],
                "correct": [
                  "a"
                ],
                "explanation": "luksOpen создаёт mapper-устройство, на котором уже можно создать ФС и смонтировать её. Сам LUKS не монтирует и не создаёт разделы."
              }
            },
            {
              "id": "storage-l8-s4",
              "title": "Ключи и восстановление",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "LUKS позволяет несколько ключевых слотов: пароль пользователя, ключ-файл, ключ восстановления. Если потерять все ключи, данные не восстановить. Проверьте, что ключ восстановления хранится отдельно от диска."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo cryptsetup luksDump /dev/sdb1\nsudo cryptsetup luksAddKey /dev/sdb1 /root/recovery.key\nsudo cryptsetup luksHeaderBackup /dev/sdb1 --header-backup-file luks-header.img\nsudo cryptsetup luksRemoveKey /dev/sdb1",
                  "caption": "Ключи LUKS"
                },
                {
                  "type": "p",
                  "text": "Шифрование защищает данные при краже диска, но не при работающей системе: пока том открыт, процессы с правами root могут читать данные. Шифрование — часть модели угроз, а не волшебная кнопка."
                }
              ]
            },
            {
              "id": "storage-l8-s5",
              "title": "Проверка: ключи",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "LUKS шифрует блочное устройство, а не отдельный файл"
                  },
                  {
                    "id": "b",
                    "text": "Потеря всех ключей означает потерю данных"
                  },
                  {
                    "id": "c",
                    "text": "Swap-файл может быть зашифрован вместе с системой"
                  },
                  {
                    "id": "d",
                    "text": "Шифрование защищает данные, пока том открыт и root активен"
                  },
                  {
                    "id": "e",
                    "text": "LUKS автоматически делает резервную копию заголовка"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c"
                ],
                "explanation": "LUKS не делает бэкап автоматически, а открытый том доступен процессам с правами. Заголовок нужно резервировать вручную и хранить отдельно."
              }
            }
          ]
        },
        {
          "id": "storage-l9",
          "title": "Производительность и обслуживание",
          "minutes": 25,
          "steps": [
            {
              "id": "storage-l9-s1",
              "title": "SMART и профилактика",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "SMART — встроенная диагностика диска. Для HDD важны Reallocated_Sector_Ct, Current_Pending_Sector, Offline_Uncorrectable; для SSD — Media_Wearout_Indicator, Percentage_Used, Available_Spare. Значения зависят от производителя, поэтому смотрите не только «OK», но и динамику."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo smartctl -a /dev/sda\nsudo smartctl -H /dev/sda\nsudo smartctl -t long /dev/sda\nsudo smartctl -l selftest /dev/sda\nsudo nvme smart-log /dev/nvme0n1",
                  "caption": "SMART-диагностика"
                },
                {
                  "type": "p",
                  "text": "Регулярный short-тест раз в неделю и long-тест раз в месяц — разумная профилактика. Но SMART не предсказывает всё: внезапный отказ контроллера возможен. Поэтому бэкап важнее любых предсказаний."
                }
              ]
            },
            {
              "id": "storage-l9-s2",
              "title": "TRIM, iostat и fio",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "SSD не знает, какие блоки больше не нужны, пока ФС не сообщит через TRIM. fstrim отправляет эту информацию контроллеру; systemd обычно запускает таймер fstrim.timer раз в неделю. Для шифрованных томов TRIM может раскрывать паттерны — решайте по модели угроз."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "sudo fstrim -av\nsystemctl status fstrim.timer\niostat -xz 1\nsudo iotop -o\nsudo fio --name=read --filename=/mnt/data/test --size=1G --rw=read --bs=1M --direct=1",
                  "caption": "TRIM и нагрузка"
                },
                {
                  "type": "p",
                  "text": "iostat показывает загрузку устройств, очередь и время отклика; высокий %util не всегда означает «диск медленный» — смотрите await и queue. fio помогает измерить реальную производительность, но на рабочем сервере его запускают осторожно."
                },
                {
                  "type": "note",
                  "text": "Не запускайте fio на продакшн-диске без согласования: тест создаёт нагрузку и может повлиять на пользователей."
                }
              ]
            },
            {
              "id": "storage-l9-s3",
              "title": "Проверка: обслуживание",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "fstrim сообщает SSD об удалённых блоках"
                  },
                  {
                    "id": "b",
                    "text": "SMART гарантирует, что диск не умрёт внезапно"
                  },
                  {
                    "id": "c",
                    "text": "iostat показывает время отклика и очередь"
                  },
                  {
                    "id": "d",
                    "text": "fio создаёт нагрузку, его запускают осторожно"
                  },
                  {
                    "id": "e",
                    "text": "TRIM всегда безопасен для шифрованных дисков"
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "SMART не даёт абсолютной гарантии. TRIM на шифрованном томе может раскрывать информацию о занятости блоков, поэтому решают по модели угроз. fstrim полезен для SSD, iostat/fio — для диагностики."
              }
            },
            {
              "id": "storage-l9-s4",
              "title": "Бэкапы: rsync и tar",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "RAID и снимки не заменяют резервную копию. Бэкап должен быть на другом носителе, желательно в другом месте, и регулярно проверяться восстановлением. Правило 3-2-1: три копии, два носителя, одна вне площадки."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "rsync -aHAX --delete /srv/data/ /backup/data/\nrsync -aHAX --info=progress2 /srv/data/ user@backup:/backup/data/\ntar -czf /backup/data-$(date +%F).tar.gz /srv/data\nsha256sum /backup/data-*.tar.gz",
                  "caption": "rsync и tar"
                },
                {
                  "type": "p",
                  "text": "rsync с --delete удаляет в приёмнике то, чего нет в источнике: это удобно для зеркала, но опасно при ошибке пути. Сначала используйте --dry-run. tar удобен для архива, но не для инкрементальных копий больших данных."
                },
                {
                  "type": "note",
                  "text": "Бэкап без проверки восстановления — это надежда, а не бэкап. Раз в месяц восстановите файл или каталог и убедитесь, что он читается."
                }
              ]
            },
            {
              "id": "storage-l9-s5",
              "title": "Проверка: бэкапы",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите rsync-команду, которая зеркалирует /srv/data/ в /backup/data/, сохраняя права, ACL и xattrs, с удалением лишнего в приёмнике.",
                "starterCode": "# rsync\n",
                "mustInclude": [
                  {
                    "pattern": "^rsync\\b",
                    "message": "Используйте rsync."
                  },
                  {
                    "pattern": "-(?:a|av|aHAX)",
                    "message": "Включите архивный режим."
                  },
                  {
                    "pattern": "HAX",
                    "message": "Добавьте -HAX для hardlinks/ACL/xattrs."
                  },
                  {
                    "pattern": "--delete\\b",
                    "message": "Добавьте --delete."
                  },
                  {
                    "pattern": "/srv/data/",
                    "message": "Укажите источник /srv/data/."
                  },
                  {
                    "pattern": "/backup/data/",
                    "message": "Укажите приёмник /backup/data/."
                  }
                ],
                "explanation": "Пример: rsync -aHAX --delete /srv/data/ /backup/data/. Слэш в конце источника означает «содержимое каталога», а не сам каталог. Перед запуском проверьте путь и сделайте --dry-run."
              }
            }
          ]
        },
        {
          "id": "storage-l10",
          "title": "Сценарии: добавить диск и не потерять данные",
          "minutes": 30,
          "steps": [
            {
              "id": "storage-l10-s1",
              "title": "Сценарий: новый диск",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Типичная задача: добавить диск /dev/sdb, разметить, создать ФС, смонтировать и закрепить в fstab. Сначала lsblk и blkid, затем parted/fdisk, mkfs, mount, проверка записи, UUID, fstab, mount -a."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "lsblk\nsudo parted /dev/sdb mklabel gpt\nsudo parted -a optimal /dev/sdb mkpart primary ext4 1MiB 100%\nsudo mkfs.ext4 -L data /dev/sdb1\nsudo mkdir -p /mnt/data\nsudo mount /dev/sdb1 /mnt/data\nsudo blkid /dev/sdb1\nsudo sh -c 'echo \"UUID=$(blkid -s UUID -o value /dev/sdb1) /mnt/data ext4 defaults,nofail,noatime 0 2\" >> /etc/fstab'\nsudo mount -a\nfindmnt /mnt/data",
                  "caption": "Новый диск: от разметки до fstab"
                },
                {
                  "type": "note",
                  "text": "Команда с echo в fstab — пример. Всегда проверяйте содержимое /etc/fstab после записи и держите резервную копию."
                }
              ]
            },
            {
              "id": "storage-l10-s2",
              "title": "Сценарий: расширить диск",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Диск вырос в гипервизоре или добавлен в LVM. Сначала определите схему: раздел + ФС, LVM или RAID. Для раздела нужно увеличить его границы (parted resizepart), затем ФС (resize2fs/xfs_growfs). Для LVM — pvresize, lvextend, затем ФС."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "lsblk\nsudo parted /dev/sdb resizepart 1 100%\nsudo resize2fs /dev/sdb1\n# или LVM:\nsudo pvresize /dev/sdb\nsudo lvextend -l +100%FREE /dev/data/files\nsudo resize2fs /dev/data/files",
                  "caption": "Расширение раздела и LVM"
                },
                {
                  "type": "p",
                  "text": "XFS расширяется через xfs_growfs уже смонтированной ФС. Btrfs — btrfs filesystem resize max. Уменьшение — отдельная, более рискованная операция; для XFS его нет."
                },
                {
                  "type": "note",
                  "text": "Перед изменением разделов и ФС сделайте бэкап. Расширение обычно безопаснее уменьшения, но сбой питания посреди операции всё равно опасен."
                }
              ]
            },
            {
              "id": "storage-l10-s3",
              "title": "Проверка: сценарии",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие шаги нужны для нового диска с ext4 и автомонтированием?",
                "options": [
                  {
                    "id": "a",
                    "text": "Разметить диск через GPT/fdisk"
                  },
                  {
                    "id": "b",
                    "text": "Создать ФС через mkfs.ext4"
                  },
                  {
                    "id": "c",
                    "text": "Смонтировать и проверить запись"
                  },
                  {
                    "id": "d",
                    "text": "Добавить UUID в fstab и выполнить mount -a"
                  },
                  {
                    "id": "e",
                    "text": "Сразу удалить /etc/fstab"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c",
                  "d"
                ],
                "explanation": "Порядок: разметка → mkfs → монтирование → проверка → UUID/fstab → mount -a. Удалять fstab нельзя: без него система не смонтирует корень и другие ФС."
              }
            },
            {
              "id": "storage-l10-s4",
              "title": "Аварийные ситуации",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Система не загружается после правки fstab — вероятная ошибка в строке. В emergency mode проверьте fstab, закомментируйте новую строку, смонтируйте корень в rw. Если диск не отвечает, используйте nofail и проверьте кабели/контроллер."
                },
                {
                  "type": "p",
                  "text": "ФС повреждена после сбоя — не монтируйте её в rw «на удачу». Сначала прочитайте dmesg, сделайте образ диска (ddrescue), затем e2fsck/xfs_repair на копии, если данные важны. Для Btrfs/ZFS используйте штатные средства и документацию."
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "code": "dmesg -T | tail -50\nsudo mount -o ro /dev/sdb1 /mnt/recovery\nsudo ddrescue /dev/sdb /backup/sdb.img /backup/sdb.map\nsudo e2fsck -f /dev/sdb1\nsudo xfs_repair -n /dev/sdb1",
                  "caption": "Осторожное восстановление"
                },
                {
                  "type": "note",
                  "text": "Если данные действительно дороги, остановитесь и сделайте посекторный образ. Каждая запись на повреждённую ФС может ухудшить ситуацию."
                }
              ]
            },
            {
              "id": "storage-l10-s5",
              "title": "Финальная проверка",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "UUID в fstab надёжнее /dev/sdX"
                  },
                  {
                    "id": "b",
                    "text": "nofail помогает загрузиться без внешнего диска"
                  },
                  {
                    "id": "c",
                    "text": "RAID и снимки полностью заменяют бэкап"
                  },
                  {
                    "id": "d",
                    "text": "Перед resize и ремонтом ФС нужен бэкап"
                  },
                  {
                    "id": "e",
                    "text": "df -i помогает найти переполнение inode"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d",
                  "e"
                ],
                "explanation": "RAID и снимки не заменяют резервную копию. UUID и nofail делают монтирование устойчивее. Перед рискованными операциями с ФС нужен бэкап, а df -i показывает inode."
              }
            }
          ]
        }
      ]
    }
  ]
};

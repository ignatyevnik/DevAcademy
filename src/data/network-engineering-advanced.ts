import type { Course } from './types';

export const networkEngineeringAdvancedCourse: Course = {
  slug: 'network-engineering-advanced',
  title: 'Network Engineering Advanced',
  subtitle: 'L2/L3, маршрутизация, overlay-сети, VPN, безопасность, балансировка и сетевая автоматизация',
  description:
    'Продвинутый курс для сетевых инженеров, DevOps и SRE, которые уже знают основы IP и хотят проектировать и эксплуатировать реальные сети. Разбираем Ethernet, VLAN, STP и LACP, IPv4/IPv6, NAT, OSPF, BGP и route reflectors, VXLAN/EVPN, IPsec и WireGuard, TLS/PKI и DNS, firewalls и zero trust, балансировку, service mesh, Kubernetes и cloud networking, SDN/NFV, автоматизацию, телеметрию, packet capture, MTU и incident response. Каждая тема заканчивается проверкой, а теория сопровождается конфигурациями, командами и production-практикой.',
  level: 'Продвинутый',
  tags: ['Networking', 'BGP', 'Routing', 'VPN', 'Security', 'Cloud', 'Automation', 'Observability'],
  accent: '#2563EB',
  icon: 'network',
  outcomes: [
    'Диагностировать L2-инциденты: MAC-таблицы, ARP/NDP, VLAN, STP/RSTP/MSTP, LACP и MLAG',
    'Проектировать адресацию, NAT/CGNAT, policy routing и отказоустойчивую маршрутизацию OSPF/BGP',
    'Строить overlay-сети на VXLAN/EVPN и выбирать между GRE, IPsec и WireGuard',
    'Настраивать PKI, TLS, DNS и защиту периметра: nftables, ACL, сегментация, DDoS, zero trust',
    'Балансировать L4/L7-трафик, понимать service mesh, Kubernetes, cloud и SDN/NFV',
    'Автоматизировать сеть через Ansible, Netmiko, NAPALM и IaC, наблюдать её метриками, flow-данными и gNMI',
    'Анализировать пакеты в tcpdump/Wireshark, находить MTU и TCP-проблемы, вести incident response и design review',
  ],
  requirements: [
    'Уверенное понимание IPv4/IPv6, масок, TCP/UDP и модели OSI',
    'Опыт работы в Linux: интерфейсы, маршруты, systemd, чтение логов',
    'Базовое знакомство с коммутацией и маршрутизацией на уровне CCNA или эквивалентном',
    'Желательно понимание DNS, TLS и HTTP; практические примеры используют iproute2, nftables и конфигурации в стиле Cisco IOS',
  ],
  modules: [
    {
      id: 'network-engineering-advanced-m1',
      title: 'L2: Ethernet, ARP, VLAN, STP и LACP',
      lessons: [
        {
          id: 'netadv-l1',
          title: 'Ethernet, MAC и ARP: как кадр находит получателя',
          minutes: 35,
          steps: [
            {
              id: 'netadv-l1-s1',
              title: 'Ethernet II, MAC-таблица и неизвестный unicast',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ethernet-кадр II состоит из адреса получателя (6 байт), адреса отправителя (6 байт), EtherType (2 байта), полезной нагрузки от 46 до 1500 байт и FCS (4 байта). Преамбула и SFD передаются до кадра, а FCS обычно проверяет и отбрасывает сетевая карта, поэтому в tcpdump вы видите кадр без FCS. MAC-адрес — локальный идентификатор интерфейса, а не глобальный маршрут: коммутатор L2 принимает решение по MAC назначения и VLAN внутри своего broadcast-домена.',
                },
                {
                  type: 'p',
                  text: 'Коммутатор изучает MAC источника вместе с портом и VLAN, а затем ищет MAC назначения в FDB. Если запись есть, кадр уходит только в нужный порт; если нет, коммутатор флудит его во все порты этого VLAN, кроме входного. Broadcast и неизвестный multicast флудятся всегда, multicast с известной записью может фильтроваться. Записи стареют, обычно через 300 секунд, поэтому молчащий хост исчезает из таблицы и следующий кадр к нему снова станет unknown unicast. Это нормально, но большой объём неизвестного unicast — признак проблемы с изучением адресов, петли или исчерпания FDB.',
                },
                {
                  type: 'table',
                  caption: 'Решение коммутатора по MAC назначения',
                  head: ['Тип адреса', 'Есть запись в FDB', 'Действие'],
                  rows: [
                    ['Unicast', 'Да', 'Передать только в порт из FDB'],
                    ['Unicast', 'Нет', 'Флудить во все порты VLAN, кроме входного'],
                    ['Broadcast', 'Не применимо', 'Флудить во все порты VLAN, кроме входного'],
                    ['Multicast', 'Да / нет', 'Фильтровать по записи или флудить в рамках VLAN'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'FDB и счётчики интерфейса в Linux',
                  code: `bridge fdb show
bridge fdb show dev eth1 | head -20
ip -s link show dev eth1
tcpdump -eni eth1 -c 5 'ether broadcast'

# FDB моста, если интерфейсы собраны в bridge br0
bridge -s fdb show br br0`,
                },
                {
                  type: 'note',
                  text: 'MAC-таблица — не то же самое, что ARP-таблица. Коммутатор не знает IP-адресов и не проверяет, что MAC принадлежит хосту. Если один и тот же MAC появляется то на одном, то на другом порту, коммутатор постоянно переучивает запись — это MAC flapping. Ищите петлю, неправильный LAG или виртуальную машину с клонированным MAC.',
                },
              ],
            },
            {
              id: 'netadv-l1-s2',
              title: 'ARP: request, reply и кэш соседей',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'IPv4-хост, желающий отправить пакет в той же подсети, знает IP соседа, но ему нужен MAC. ARP отправляет broadcast-запрос «кто имеет 192.0.2.10?» с собственным MAC, а владелец адреса отвечает unicast-ом. Ответ попадает в ARP-кэш отправителя, после чего Ethernet-кадр уже можно собрать. ARP не имеет аутентификации: любой хост в broadcast-домене может заявить чужой IP или подменить ответ. Это основа ARP spoofing и причина, по которой в сегментах с недоверенными хостами применяют Dynamic ARP Inspection вместе с DHCP snooping.',
                },
                {
                  type: 'p',
                  text: 'ARP-кэш живёт ограниченное время и имеет состояния: запись может быть reachable, stale, delay, probe или failed. У Linux-хоста важно проверять не только наличие записи, но и её состояние: stale-запись ещё используется для попытки доставки, но требует обновления. Gratuitous ARP (ARP с собственным IP в качестве отправителя и получателя) применяют при поднятии интерфейса, переключении VIP или обнаружении конфликта. В IPv6 функции ARP заменяет Neighbor Discovery: запрос идёт на solicited-node multicast, а не на broadcast, и использует ICMPv6.',
                },
                {
                  type: 'table',
                  caption: 'ARP и IPv6 Neighbor Discovery',
                  head: ['Аспект', 'ARP для IPv4', 'NDP для IPv6'],
                  rows: [
                    ['Тип запроса', 'ARP Request, broadcast', 'Neighbor Solicitation, solicited-node multicast'],
                    ['Ответ', 'ARP Reply, unicast', 'Neighbor Advertisement, unicast'],
                    ['Проверка уникальности', 'ARP probe / конфликт', 'Duplicate Address Detection'],
                    ['Кэш', 'ARP cache', 'Neighbor cache'],
                    ['Риск подмены', 'ARP spoofing', 'NA spoofing, RA spoofing'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка соседей и ARP-обмена',
                  code: `ip neigh show
ip neigh show dev eth0 nud stale
ip -6 neigh show
arping -I eth0 -c 3 192.0.2.10
arping -D -I eth0 192.0.2.10
tcpdump -eni eth0 arp -c 10`,
                },
                {
                  type: 'note',
                  text: 'arping -D проверяет, занят ли адрес: если кто-то уже отвечает на него, утилита завершится с ошибкой. Это полезно перед назначением статического IP. proxy_arp на маршрутизаторе заставляет отвечать на ARP за адреса за другим интерфейсом; включайте его осознанно, иначе получите неожиданное «удлинение» L2-домена и трудную диагностику.',
                },
              ],
            },
            {
              id: 'netadv-l1-s3',
              title: 'Диагностика ARP и L2-инцидентов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'L2-проблемы редко выглядят как «сломался Ethernet»: чаще это «один хост иногда недоступен», «после переключения пропал VIP» или «трафик идёт, но очень медленно». Начинайте с границ: работает ли физический линк, виден ли MAC на соседнем коммутаторе, совпадают ли VLAN на обоих концах, нет ли дублирующегося IP. Полезно сравнить рабочего и нерабочего клиента в одном сегменте: если оба в одном VLAN, но один не получает ARP-ответ, проблема не в маршрутизации L3.',
                },
                {
                  type: 'p',
                  text: 'MAC flapping опасен тем, что переполняет CPU коммутатора и вызывает кратковременные провалы у всех хостов. Причины: петля L2, неправильно собранный LAG (один канал статический, другой LACP), две NIC с одинаковым MAC после клонирования VM, неправильный bridge между интерфейсами. Если MAC «прыгает» между физическим портом и LAG, проверьте, не включён ли один и тот же VLAN на лишнем порту. Если ARP-запись указывает на чужой MAC, проверьте, не настроен ли proxy ARP или балансировщик с общим VIP.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сбор доказательств на хосте и в мосте',
                  code: `# 1. Состояние линка, ошибки и MTU
ip -s link show dev eth0
ethtool eth0 | sed -n '1,25p'

# 2. Кто отвечает на ARP и не дублируется ли адрес
arping -I eth0 -c 3 192.0.2.10
arping -D -I eth0 192.0.2.10

# 3. MAC-таблица моста и наблюдение за перемещениями
bridge fdb show br br0
bridge monitor fdb

# 4. Захват только служебного L2-трафика
tcpdump -eni eth0 'arp or (ether proto 0x88cc)' -c 20`,
                },
                {
                  type: 'table',
                  caption: 'Симптом → гипотеза → проверка',
                  head: ['Симптом', 'Вероятная причина', 'Что проверить'],
                  rows: [
                    ['Периодически пропадает хост', 'MAC flapping или дублирующийся IP', 'FDB, bridge monitor fdb, arping -D'],
                    ['Нет ARP-ответа, линк up', 'VLAN mismatch или фильтр', 'bridge vlan, allowed VLAN, tcpdump'],
                    ['ARP есть, ping не идёт', 'ACL, rp_filter, маршрут', 'ip route get, nft list ruleset'],
                    ['После переезда VM пропал VIP', 'Gratuitous ARP не обновил кэши', 'ARP-кэш шлюза, GARP, keepalived'],
                    ['Растут ошибки CRC', 'Кабель, оптика, порт', 'ethtool -S, счётчики коммутатора'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не начинайте с перезагрузки коммутатора. Сначала сохраните FDB, счётчики ошибок и ARP-кэши: после перезагрузки доказательства исчезнут. На управляемых коммутаторах снимайте show mac address-table, show interfaces counters errors и show spanning-tree; на Linux — bridge fdb и ip -s link.',
                },
              ],
            },
            {
              id: 'netadv-l1-s4',
              title: 'Практикум: неизвестный unicast и MAC flapping',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сценарий: после подключения нового сервера в VLAN 20 пользователи жалуются на кратковременные обрывы, а на коммутаторе растут счётчики broadcast и CPU. На порту сервера включён access VLAN 20, но в сервере два интерфейса объединены в bridge без STP и оба подключены в один и тот же VLAN. В результате кадры возвращаются в сегмент, MAC сервера изучается то с одного порта, то с другого, а FDB постоянно перезаписывается.',
                },
                {
                  type: 'p',
                  text: 'Правильная последовательность: локализовать VLAN и порты, увидеть перемещение MAC, проверить конфигурацию LAG/bridge, временно отключить один из портов и убедиться, что шторм прекратился. После устранения причины включите BPDU guard на edge-портах, storm control и port security там, где это уместно. Если серверу действительно нужны два линка, объединяйте их в LACP, а не в независимые порты.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'План сбора данных до изменений',
                  code: `# На хосте-виновнике: какие интерфейсы в одном мосту
ip -d link show type bridge
bridge link show
bridge fdb show br br0 | grep -i '00:11:22:33:44:55'

# На коммутаторе (пример в стиле Cisco IOS)
show mac address-table address 0011.2233.4455
show interfaces counters errors
show spanning-tree vlan 20
show interfaces status err-disabled

# Контрольный захват широковещательного шторма
tcpdump -eni eth0 'ether broadcast' -c 50`,
                },
                {
                  type: 'list',
                  items: [
                    'Зафиксируйте время начала, VLAN, список затронутых хостов и последние изменения.',
                    'Проверьте, не появился ли один MAC на двух портах одного VLAN.',
                    'Временно изолируйте подозрительный порт; не отключайте uplink без плана.',
                    'Устраните причину: LACP, BPDU guard, storm control или удаление лишнего bridge.',
                    'Подтвердите восстановление: нет роста ошибок, FDB стабильна, задержка вернулась к baseline.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если MAC flapping идёт между двумя коммутаторами, не спешите винить сервер. Возможна петля через незадокументированный patchcord или L2-туннель. Проверьте не только конфиг портов, но и физическую схему: новые кабели, временные подключения и резервные uplink.',
                },
              ],
            },
            {
              id: 'netadv-l1-s5',
              title: 'Проверка: Ethernet, ARP и L2',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о коммутации Ethernet и ARP верны?',
                options: [
                  { id: 'a', text: 'Коммутатор принимает решение по MAC назначения и VLAN; IP-адрес ему для этого не нужен' },
                  { id: 'b', text: 'Неизвестный unicast флудится в рамках VLAN, если MAC назначения отсутствует в FDB' },
                  { id: 'c', text: 'ARP Request по умолчанию отправляется unicast-ом на MAC шлюза' },
                  { id: 'd', text: 'MAC flapping может быть вызван петлёй L2 или неправильно настроенным LAG' },
                  { id: 'e', text: 'IPv6 Neighbor Discovery использует broadcast-запросы так же, как ARP' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Коммутатор L2 смотрит MAC и VLAN, а неизвестный unicast флудит. ARP Request — broadcast, ARP Reply — unicast. IPv6 NDP не использует broadcast: Neighbor Solicitation идёт на solicited-node multicast. MAC flapping — типичный признак петли или ошибки агрегации.',
              },
            },
          ],
        },
        {
          id: 'netadv-l2',
          title: 'VLAN, 802.1Q и маршрутизация между сегментами',
          minutes: 35,
          steps: [
            {
              id: 'netadv-l2-s1',
              title: 'VLAN как граница broadcast-домена',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'VLAN делит один физический коммутатор на несколько логических L2-сегментов. Кадры разных VLAN изолированы на L2: коммутатор не передаёт их между портами разных VLAN, даже если физически порты находятся на одном устройстве. Каждому порту назначается PVID — VLAN для нетегированных кадров. Access-порт обычно принимает только нетегированные кадры и относит их к одному VLAN; trunk-порт передаёт несколько VLAN с тегами 802.1Q, а один из VLAN может быть нетегированным — native VLAN.',
                },
                {
                  type: 'p',
                  text: 'VLAN — это не средство безопасности сам по себе: хост в VLAN 10 может попытаться отправить кадр с тегом VLAN 20, если порт настроен как trunk. На access-порту тегированный кадр обычно отбрасывается, но на недоверенных trunk-портах нужна явная фильтрация allowed VLAN. Trunk к серверу с гипервизором — это часто trunk к виртуальным коммутаторам: ошибка в allowed list может открыть лишние сегменты или, наоборот, «потерять» VLAN. Для управления используйте отдельный management VLAN и не смешивайте его с пользовательским трафиком.',
                },
                {
                  type: 'table',
                  caption: 'Режимы портов и теги',
                  head: ['Режим', 'Входящий кадр', 'Исходящий кадр', 'Типичное применение'],
                  rows: [
                    ['Access VLAN 20', 'Нетегированный → VLAN 20', 'Нетегированный', 'Рабочая станция, сервер с одним NIC'],
                    ['Trunk, tagged 20', 'С тегом 20 → VLAN 20', 'С тегом 20', 'Межкоммутаторный uplink'],
                    ['Trunk, native 999', 'Без тега → VLAN 999', 'Без тега', 'Служебный или legacy-сегмент'],
                    ['Trunk к гипервизору', 'Теги разрешённых VLAN', 'Теги разрешённых VLAN', 'Виртуальные машины и bridge'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка VLAN-конфигурации на Linux-мосте',
                  code: `ip -d link show dev eth0
bridge vlan show
bridge vlan show dev eth0
bridge -d link show dev eth0

# На коммутаторе Cisco IOS
show vlan brief
show interfaces switchport
show interfaces trunk`,
                },
                {
                  type: 'note',
                  text: 'VLAN 1 по умолчанию часто является native VLAN на trunk-портах. Оставлять его для пользовательского трафика — плохая практика: нетегированный трафик легко перепутать с management и сложнее отладить. Назначьте отдельный native VLAN, который не используется на access-портах, и явно ограничьте allowed list.',
                },
              ],
            },
            {
              id: 'netadv-l2-s2',
              title: '802.1Q и trunk: тег, native VLAN, allowed list',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '802.1Q добавляет в Ethernet-кадр 4-байтовый тег после MAC источника: TPID 0x8100, 3 бита PCP для приоритета QoS, 1 бит DEI и 12-битный VLAN ID. VID 0 означает priority tag без VLAN, VID 4095 зарезервирован. Тег увеличивает кадр на 4 байта: при MTU 1500 полезной нагрузки кадр на trunk становится 1522 байта вместе с FCS, поэтому коммутаторы должны поддерживать увеличенный размер кадра на транзитных линках. Для обычного трафика это не меняет IP MTU, но при jumbo frames и инкапсулациях важно считать байты.',
                },
                {
                  type: 'p',
                  text: 'Trunk передаёт только разрешённые VLAN. Если VLAN не разрешён на одном конце, трафик молча отбрасывается; если на одном конце тег 20, а на другом этот VLAN назначен native, кадры попадут в неправильный сегмент. Native VLAN должен совпадать на обоих концах trunk-а. На практике используют native VLAN, не совпадающий ни с одним пользовательским, и отключают DTP/автосогласование режимов там, где оно не нужно. Cisco-подобная конфигурация ниже задаёт trunk, native VLAN 999 и явный список разрешённых VLAN.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Trunk в стиле Cisco IOS',
                  code: `interface GigabitEthernet1/0/10
 description TRUNK-to-leaf-02
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30,999
 switchport nonegotiate
 no shutdown

! Проверка
show interfaces GigabitEthernet1/0/10 switchport
show interfaces trunk
show vlan id 20`,
                },
                {
                  type: 'list',
                  items: [
                    'Allowed list — это не то же самое, что список активных VLAN на access-портах: trunk должен явно разрешать каждый VLAN.',
                    'Native VLAN должен совпадать на обоих концах; нетегированный кадр на trunk относится именно к нему.',
                    'Management VLAN держите отдельно от пользовательских и ограничивайте доступ к нему ACL.',
                    'На виртуальных коммутаторах гипервизора проверяйте, какие VLAN разрешены на vSwitch и порт-группах.',
                    'После изменения allowed list проверьте не только новый VLAN, но и то, что старые не пропали.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибка «на одном конце trunk, на другом access» обычно ломает несколько VLAN сразу. Если нужно подключить коммутатор к коммутатору, используйте trunk; если к конечному хосту — access. Смешанный режим допустим только для хоста с VLAN-aware стеком, и тогда теги должны совпадать с обеих сторон.',
                },
              ],
            },
            {
              id: 'netadv-l2-s3',
              title: 'Маршрутизация между VLAN',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'VLAN изолирует L2, поэтому для обмена между VLAN нужен L3-маршрутизатор. Варианты: router-on-a-stick (один физический интерфейс с подынтерфейсами 802.1Q), L3-коммутатор с SVI (Switch Virtual Interface) на каждый VLAN либо отдельные routed-порты. В первых двух случаях шлюзом для хостов служит IP интерфейса маршрутизатора в соответствующем VLAN. На Linux подынтерфейсы создаются через ip link add link ... type vlan, после чего включается ip_forward.',
                },
                {
                  type: 'p',
                  text: 'SVI на L3-коммутаторе удобнее: трафик между VLAN не поднимается на внешний маршрутизатор, а обрабатывается в ASIC. Но SVI не появляется сам: VLAN должен существовать и быть активен хотя бы на одном порту или trunk, иначе интерфейс останется down. Router-on-a-stick проще масштабируется по количеству VLAN, но ограничен пропускной способностью одного физического линка и может стать точкой перегрузки. При нескольких маршрутизаторах следите за асимметричной маршрутизацией и состоянием firewalls.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Linux router-on-a-stick и SVI в стиле Cisco',
                  code: `# Linux: VLAN-подынтерфейсы и шлюзы
ip link add link eth0 name eth0.10 type vlan id 10
ip link add link eth0 name eth0.20 type vlan id 20
ip link set eth0.10 up
ip link set eth0.20 up
ip addr add 192.168.10.1/24 dev eth0.10
ip addr add 192.168.20.1/24 dev eth0.20
sysctl -w net.ipv4.ip_forward=1
ip route

# Cisco L3 switch: VLAN и SVI
vlan 10
 name USERS
vlan 20
 name SERVERS
interface Vlan10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
interface Vlan20
 ip address 192.168.20.1 255.255.255.0
 no shutdown`,
                },
                {
                  type: 'table',
                  caption: 'Где маршрутизировать меж-VLAN трафик',
                  head: ['Вариант', 'Плюсы', 'Ограничения'],
                  rows: [
                    ['Router-on-a-stick', 'Просто, один физический линк, легко добавить VLAN', 'Линк — узкое место; задержка и единая точка отказа'],
                    ['L3 switch + SVI', 'Высокая скорость, локальная маршрутизация', 'Сложнее ACL, контроль и отладка; нужен L3-коммутатор'],
                    ['Routed-порты', 'Чистый L3, без STP на межсетевых линках', 'Больше подсетей и IP-адресов, меньше гибкости L2'],
                    ['Firewall как шлюз', 'Контроль политик и логирование', 'Дороже по latency и пропускной способности'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Если меж-VLAN трафик должен проходить через firewall, не делайте L3-коммутатор шлюзом по умолчанию для обоих VLAN: иначе трафик пойдёт мимо контроля. Настройте отдельные зоны/VRF и маршруты так, чтобы возвратный трафик проходил через тот же firewall. Это важно для stateful-проверки.',
                },
              ],
            },
            {
              id: 'netadv-l2-s4',
              title: 'Диагностика VLAN и trunk',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Начните с того, видит ли коммутатор MAC хоста в ожидаемом VLAN. Если MAC виден в VLAN 20 на порту A, но не виден на trunk к соседнему коммутатору, проблема в allowed list или в том, что VLAN не создан на транзитном устройстве. Если MAC виден в неправильном VLAN, проверьте native VLAN и PVID. На Linux-мосте с VLAN filtering команда bridge vlan show показывает, какие VLAN разрешены на каждом порту и какой из них PVID; это быстрее, чем гадать по конфигу.',
                },
                {
                  type: 'p',
                  text: 'Захват на trunk-интерфейсе показывает теги, но не забывайте, что на access-порту и внутри bridge тег может сниматься. Если вы снимаете pcap на хосте, теги VLAN могут быть не видны, даже если на проводе они есть. На Linux с аппаратным offload теги может обрабатывать NIC. Для проверки путей используйте одинаковые точки захвата на обоих концах и сравнивайте идентификаторы VLAN и MAC. При странных «пропажах» трафика проверяйте, не включён ли VLAN pruning на trunk, который удаляет ненужные VLAN из разрешённого списка.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Команды диагностики VLAN',
                  code: `# Linux bridge с VLAN filtering
bridge vlan show
bridge vlan show dev eth1
bridge -d link show dev eth1
ip -d link show dev eth0.20

# Захват на trunk: теги должны быть видны
tcpdump -eni eth0 vlan -c 20

# Cisco IOS
show vlan brief
show interfaces trunk
show mac address-table vlan 20
show interfaces GigabitEthernet1/0/10 switchport`,
                },
                {
                  type: 'table',
                  caption: 'Типичные симптомы VLAN',
                  head: ['Симптом', 'Что проверить'],
                  rows: [
                    ['Хост не получает адрес в VLAN 20', 'PVID/access VLAN, DHCP relay, trunk allowed'],
                    ['Между коммутаторами нет VLAN 30', 'VLAN создан на транзите, allowed list, pruning'],
                    ['Трафик попал в чужой VLAN', 'Native VLAN, PVID, trunk на хосте'],
                    ['После смены native VLAN пропал management', 'Совпадение native на обоих концах, ACL'],
                    ['Trunk up, но нет трафика', 'STP blocking, BPDU guard, ошибка кабеля'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не отключайте STP на trunk-портах ради «скорости сходимости». Если нужна быстрая сходимость, используйте RSTP/MSTP и edge-порты с BPDU guard. Отключение STP на межкоммутаторном линке создаёт риск петли и широковещательного шторма.',
                },
              ],
            },
            {
              id: 'netadv-l2-s5',
              title: 'Проверка: VLAN и режимы портов',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Сопоставьте описание с режимом порта или элементом VLAN.',
                columns: ['Access', 'Trunk', 'Native VLAN', 'SVI'],
                rows: [
                  { label: 'Принимает нетегированный кадр и относит его к одному VLAN', correct: ['Access'] },
                  { label: 'Передаёт несколько VLAN с тегами 802.1Q', correct: ['Trunk'] },
                  { label: 'VLAN для нетегированных кадров на trunk-порту', correct: ['Native VLAN'] },
                  { label: 'L3-интерфейс коммутатора, который служит шлюзом для VLAN', correct: ['SVI'] },
                ],
                explanation:
                  'Access-порт работает с одним VLAN и нетегированным трафиком. Trunk переносит несколько VLAN с тегами. Native VLAN — единственный VLAN на trunk, который может идти без тега. SVI — виртуальный L3-интерфейс коммутатора для маршрутизации VLAN.',
              },
            },
          ],
        },
        {
          id: 'netadv-l3',
          title: 'STP, RSTP и MSTP: петли, root bridge и защита L2',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l3-s1',
              title: 'Зачем нужен STP: петля L2 и BPDU',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ethernet-кадр не имеет поля TTL, поэтому петля на канальном уровне не «умирает» естественным образом. Если между двумя коммутаторами существует два пути, broadcast-кадр вернётся и снова будет разослан; количество копий растёт лавинообразно, переполняются CPU и таблицы MAC, а сегмент перестаёт передавать полезный трафик. Spanning Tree Protocol (IEEE 802.1D) строит логическое дерево без циклов: выбирает root bridge, назначает каждому сегменту один designated port, а остальные блокирует.',
                },
                {
                  type: 'p',
                  text: 'Коммутаторы обмениваются Configuration BPDU, в которых есть bridge ID (priority + MAC), root ID, path cost и таймеры. Root bridge — коммутатор с наименьшим bridge ID; чем выше priority, тем менее предпочтителен коммутатор. Каждый не-root коммутатор выбирает root port с минимальной стоимостью пути к корню, а в каждом сегменте — designated port. Порт, который не является ни root, ни designated, находится в blocking/alternate. BPDU отправляются каждые 2 секунды; max age по умолчанию 20 секунд, forward delay 15 секунд. Это классический STP, его сходимость после отказа измеряется десятками секунд.',
                },
                {
                  type: 'mermaid',
                  caption: 'Петля L2 и широковещательный шторм',
                  code: `flowchart LR
  A["Коммутатор A"] --- B["Коммутатор B"]
  B --- C["Коммутатор C"]
  C --- A
  A -.->|"широковещательный шторм"| B
  B -.->|"дубликаты кадров"| C`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Признаки петли и STP на Linux и Cisco',
                  code: `# Linux bridge: STP включается при создании/настройке bridge
ip -d link show br0
bridge -d link show

# Захват BPDU: служба STP использует link-local multicast
tcpdump -eni eth0 'ether dst 01:80:c2:00:00:00' -c 10

# Cisco IOS
show spanning-tree
show spanning-tree vlan 20
show interfaces status err-disabled`,
                },
                {
                  type: 'note',
                  text: 'BPDU — служебные кадры канального уровня, а не IP-пакеты. Они идут на MAC 01:80:C2:00:00:00 и не видны фильтру ip/ip6. Если вы фильтруете BPDU на порту, STP может «потерять» соседа и открыть петлю. BPDU guard, наоборот, блокирует edge-порт, на котором неожиданно появились BPDU, — это защита от подключения коммутатора к порту хоста.',
                },
              ],
            },
            {
              id: 'netadv-l3-s2',
              title: 'RSTP: роли, состояния и быстрая сходимость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Rapid STP (IEEE 802.1w) сохраняет идею дерева, но ускоряет сходимость: вместо пассивного ожидания таймеров соседи обмениваются proposal/agreement и быстро переводят порты в forwarding. RSTP вводит роли root, designated, alternate, backup и состояния discarding, learning, forwarding. Edge-порт (бывший portfast) сразу переходит в forwarding, потому что к нему подключён конечный хост. Если на edge-порт приходит BPDU, значит, там не хост, и порт лучше заблокировать через BPDU guard.',
                },
                {
                  type: 'p',
                  text: 'RSTP обратно совместим с 802.1D, но при смешивании версий часть ускорений теряется. Принятая практика: включить RSTP везде, где нет причин для MSTP, явно пометить edge-порты и защитить их BPDU guard, а на межкоммутаторных портах оставить Proposal/Agreement и не отключать STP. Быстрая сходимость не должна достигаться ценой отказа от контроля петель. Если в сети несколько VLAN и групп администраторов, MSTP часто удобнее: он позволяет держать разные деревья для разных групп VLAN.',
                },
                {
                  type: 'table',
                  caption: 'Роли и состояния RSTP',
                  head: ['Роль', 'Состояние', 'Что делает'],
                  rows: [
                    ['Root port', 'Forwarding', 'Лучший путь к root bridge у не-root коммутатора'],
                    ['Designated port', 'Forwarding', 'Передаёт трафик в сегмент, отправляет BPDU'],
                    ['Alternate port', 'Discarding', 'Резервный путь, не пересылает кадры'],
                    ['Backup port', 'Discarding', 'Резервный путь к тому же сегменту, если есть дублирование'],
                    ['Edge port', 'Forwarding', 'Конечный хост; при BPDU нужен BPDU guard'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'RSTP и edge-порты в стиле Cisco IOS',
                  code: `spanning-tree mode rapid-pvst
interface GigabitEthernet1/0/48
 description ACCESS-host
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast edge
 spanning-tree bpduguard enable
! На межкоммутаторном порту portfast не включайте
show spanning-tree summary
show spanning-tree interface GigabitEthernet1/0/48 detail`,
                },
                {
                  type: 'note',
                  text: 'Edge-порт не должен быть транзитом между коммутаторами. Если после установки IP-телефона или каскадного коммутатора на edge-порту приходят BPDU, BPDU guard переведёт порт в err-disabled. Это ожидаемо; не отключайте защиту, а перенесите порт в корректный профиль.',
                },
              ],
            },
            {
              id: 'netadv-l3-s3',
              title: 'MSTP, root bridge и защита от петель',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'MSTP (IEEE 802.1s) объединяет VLAN в instance-ы, каждый со своим деревом. Все коммутаторы одного MST-региона должны иметь одинаковые имя, revision и mapping VLAN → instance; иначе регионы не объединятся и могут сформироваться отдельные деревья с неожиданными блокировками. Root bridge для каждого instance нужно задавать явно: основной — на ядре или распределённом L3-коммутаторе, вторичный — на резервном. Оставлять выбор корня на «наименьший MAC» — значит зависеть от случайного порядка включения и получить трафик через доступный коммутатор.',
                },
                {
                  type: 'p',
                  text: 'Root guard не даёт соседнему коммутатору стать корнем на этом порту: если приходит BPDU superior, порт блокируется. Loop guard защищает от потери BPDU на blocking/alternate-порту: при исчезновении BPDU порт не переходит в forwarding, а остаётся в loop-inconsistent. BPDU guard — для edge-портов. Storm control ограничивает broadcast/multicast/unknown unicast, но это защита от последствий, а не замена STP. Все три механизма дополняют друг друга и должны быть включены осознанно.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'MSTP-регион и root/guard в стиле Cisco IOS',
                  code: `spanning-tree mode mst
spanning-tree mst configuration
 name CAMPUS
 revision 1
 instance 1 vlan 10,20
 instance 2 vlan 30,40
 exit
spanning-tree mst 1 root primary
spanning-tree mst 2 root secondary
interface GigabitEthernet1/0/48
 spanning-tree portfast edge
 spanning-tree bpduguard enable
interface GigabitEthernet1/0/1
 spanning-tree guard root
show spanning-tree mst configuration
show spanning-tree mst 1`,
                },
                {
                  type: 'list',
                  items: [
                    'Root bridge задавайте на ядре; secondary — на резервном ядре, чтобы после отказа не выбирался доступный коммутатор.',
                    'Не смешивайте PVST+ и MSTP на одном L2-домене без плана: instance-ы и VLAN могут не совпасть.',
                    'Root guard — на портах, где не должно быть корня; BPDU guard — на edge-портах; loop guard — на blocking/alternate.',
                    'Storm control настраивайте по baseline, а не «на глаз»: слишком низкий порог будет резать нормальный broadcast.',
                    'После изменения STP проверьте, что root и роли портов ожидаемы на каждом коммутаторе.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании часто спрашивают, почему STP не спасает от петли. Он спасает от петель в своей топологии, но не от ошибок конфигурации (BPDU filter, отключённый STP, неправильный LAG), не от петли на уровне приложения и не от флуда неизвестного unicast. STP — механизм предотвращения L2-циклов, а не универсальная защита.',
                },
              ],
            },
            {
              id: 'netadv-l3-s4',
              title: 'Диагностика STP и L2-петель',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'При подозрении на петлю сначала фиксируют симптомы: загрузка CPU, рост broadcast, лавина MAC-переходов, ошибки на портах. Затем смотрят топологию STP: кто root, какие порты blocked, совпадают ли ожидания с дизайном. Если все порты forwarding при наличии физической петли, ищите отключённый STP, BPDU filter или неправильный тип порта. Если порт ушёл в err-disabled, смотрите причину: BPDU guard, link flap, port security. Не снимайте err-disabled вслепую — сначала устраните причину.',
                },
                {
                  type: 'p',
                  text: 'Полезно сравнить вывод show spanning-tree на двух коммутаторах: root ID должен совпадать, роли — быть взаимно согласованными. В MSTP проверьте show spanning-tree mst configuration на обоих концах: одинаковые name, revision и mapping. На Linux-мосте смотрите ip -d link show br0: stp_state должен быть 1, если STP нужен. При захвате BPDU убедитесь, что вы видите кадры с обоих концов, а не только со стороны корня. Если вы используете SPAN/RSPAN, учитывайте, что зеркалирование может не показывать BPDU, отброшенные ASIC.',
                },
                {
                  type: 'table',
                  caption: 'Что означает состояние порта',
                  head: ['Наблюдение', 'Возможная причина', 'Действие'],
                  rows: [
                    ['Все порты forwarding, петля по схеме', 'STP выключен или BPDU filter', 'Включить STP, убрать фильтр, проверить дизайн'],
                    ['Порт err-disabled с BPDU guard', 'На edge-порт подключили коммутатор', 'Перенести в trunk-профиль или отключить устройство'],
                    ['Корень — доступный коммутатор', 'Не задан root priority', 'Назначить primary/secondary на ядре'],
                    ['MAC flapping между LAG и портом', 'Неправильно собран LAG', 'Проверить LACP и конфиг member-портов'],
                    ['Loop guard: loop-inconsistent', 'Потеряны BPDU на blocking-порту', 'Проверить линк и BPDU filter'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Снятие доказательств при петле',
                  code: `# Linux
ip -d link show br0
bridge -d link show
bridge monitor fdb
tcpdump -eni eth0 'ether dst 01:80:c2:00:00:00' -c 20

# Cisco IOS
show spanning-tree summary
show spanning-tree inconsistentports
show spanning-tree vlan 20
show interfaces counters errors
show interfaces status err-disabled
show logging | include BPDU|LOOP|storm`,
                },
                {
                  type: 'note',
                  text: 'Если вы вынуждены отключить STP на время работ, делайте это только на изолированном сегменте и с физическим контролем. В production отключение STP на транзитном линке — почти гарантированный путь к широковещательному шторму при следующем изменении кабеля.',
                },
              ],
            },
            {
              id: 'netadv-l3-s5',
              title: 'Проверка: STP и защита L2',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте элемент STP/RSTP с его назначением.',
                pairs: [
                  { left: 'Root bridge', right: 'Коммутатор с наименьшим bridge ID, корень дерева' },
                  { left: 'Root port', right: 'Порт с лучшим путём к корню у не-root коммутатора' },
                  { left: 'Designated port', right: 'Порт, который пересылает трафик в сегмент' },
                  { left: 'Alternate port', right: 'Заблокированный резервный путь к корню' },
                  { left: 'BPDU guard', right: 'Блокирует edge-порт при неожиданном BPDU' },
                  { left: 'Max Age', right: 'Время устаревания информации о корне в классическом STP' },
                ],
                explanation:
                  'Root bridge — корень дерева. Root port ведёт к корню, designated port обслуживает сегмент, alternate — резервный заблокированный путь. BPDU guard защищает edge-порты, а Max Age задаёт срок устаревания BPDU в 802.1D. В RSTP таймеры играют меньшую роль благодаря handshake.',
              },
            },
          ],
        },
        {
          id: 'netadv-l4',
          title: 'LACP, агрегация каналов и MLAG',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l4-s1',
              title: 'LACP: как два порта становятся одним каналом',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Link Aggregation Control Protocol (IEEE 802.1AX, исторически 802.3ad) объединяет несколько физических линков в один логический канал. LACP обменивается LACPDU, согласует system ID, ключ агрегации, приоритеты и номера портов, а затем выбирает активные (selected) и резервные (standby) порты. Режим active отправляет LACPDU сразу и может инициировать согласование; passive ждёт, пока партнёр начнёт. Два passive-порта не договорятся, а статический LAG с одной стороны и LACP с другой обычно не поднимется или поведёт себя нестабильно.',
                },
                {
                  type: 'p',
                  text: 'LACP проверяет физическую согласованность: скорость, дуплекс, тип среды, а также ключ агрегации, который зависит от конфигурации порта. Все члены должны иметь одинаковый VLAN/trunk-профиль, иначе трафик может уйти не туда или порт не станет selected. Количество активных портов ограничено: часто 8 active и 8 standby на группу, но это зависит от платформы. LACP не балансирует трафик по нагрузке и не гарантирует одинаковую полосу для каждого потока — это отдельная функция hashing.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'LACP-агрегация в стиле Cisco IOS',
                  code: `interface range GigabitEthernet1/0/1-2
 description LACP-to-spine-01
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30,999
 channel-group 10 mode active
 no shutdown
! Проверки
show etherchannel summary
show etherchannel 10 port-channel
show lacp neighbor
show lacp counters`,
                },
                {
                  type: 'table',
                  caption: 'Режимы агрегации и совместимость',
                  head: ['Сторона A', 'Сторона B', 'Результат'],
                  rows: [
                    ['active', 'active', 'LACP-согласование, канал поднимается'],
                    ['active', 'passive', 'LACP-согласование, канал поднимается'],
                    ['passive', 'passive', 'LACPDU никто не инициирует, канал не поднимается'],
                    ['on (static)', 'on (static)', 'Статический LAG без проверки LACP; опаснее при ошибках'],
                    ['on', 'active', 'Обычно несовместимо; порт не станет selected'],
                  ],
                },
                {
                  type: 'note',
                  text: 'LACP не заменяет STP и не создаёт «безопасную петлю». Если два коммутатора соединены LAG, LACP должен быть настроен симметрично, а STP — корректно работать поверх логического канала. Проверяйте, что в Port-Channel действительно selected нужные порты, а не только что интерфейс up.',
                },
              ],
            },
            {
              id: 'netadv-l4-s2',
              title: 'Хеширование трафика и цена одного потока',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Агрегация не делает один поток быстрее: балансировка выполняется по хешу заголовков, поэтому один TCP-поток почти всегда идёт через один физический член LAG. Хеш может учитывать MAC (L2), IP (L3) и порты (L3+4). Для множества коротких соединений это даёт хорошее распределение, но несколько крупных elephant flows могут перекосить канал: один член загружен на 90%, остальные — на 20%. При выборе xmit_hash_policy учитывайте трафик: layer3+4 обычно лучше для серверов и NAT, layer2+3 — для L2-транзита.',
                },
                {
                  type: 'p',
                  text: 'Хеш должен быть стабильным для потока, иначе пакеты переставятся и TCP будет ретрансмитить. На linux bonding режим 802.3ad поддерживает xmit_hash_policy layer3+4, но не все NIC и не все версии ядра ведут себя одинаково с фрагментами, VLAN и туннелями. Чем глубже инкапсуляция, тем важнее, какие поля попадут в хеш: VXLAN/EVPN и IPsec могут скрыть внутренние порты от underlay. Для сетей с преобладанием одного большого потока (резервное копирование, репликация) лучше планировать несколько потоков или отдельные линки.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Linux bonding и проверка распределения',
                  code: `ip link add bond0 type bond mode 802.3ad miimon 100 lacp_rate fast xmit_hash_policy layer3+4
ip link set eth0 master bond0
ip link set eth1 master bond0
ip link set bond0 up
ip -d link show bond0
cat /proc/net/bonding/bond0

# Ошибки и счётчики членов
ethtool -S eth0 | grep -Ei 'crc|error|drop'
ethtool -S eth1 | grep -Ei 'crc|error|drop'`,
                },
                {
                  type: 'table',
                  caption: 'Что влияет на распределение',
                  head: ['Фактор', 'Эффект'],
                  rows: [
                    ['Число потоков', 'Мало длинных потоков → плохой баланс, много коротких → лучше'],
                    ['Поля хеша', 'L2 не видит IP, L3+4 различает порты; инкапсуляция скрывает внутренние поля'],
                    ['Симметрия хеша', 'На разных концах может быть разная политика; это допустимо, но усложняет прогноз'],
                    ['Скорость/дуплекс', 'Несовпадение не даст корректного канала или вызовет ошибки'],
                    ['VLAN/trunk', 'Разные профили членов ломают агрегацию или приводят к потере VLAN'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Наблюдайте не только среднюю загрузку LAG, но и загрузку каждого члена. Если один порт стабильно на 90%, а остальные простаивают, это не «нормальный LACP», а признак перекоса хеширования. Решения: сменить hash policy, увеличить число потоков, использовать ECMP на L3 или перераспределить нагрузку приложением.',
                },
              ],
            },
            {
              id: 'netadv-l4-s3',
              title: 'MLAG/vPC: два коммутатора как один LACP-партнёр',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'MLAG (multi-chassis LAG), Cisco vPC и аналогичные технологии позволяют двум независимым коммутаторам представляться серверу как один LACP-партнёр. Сервер держит LACP-канал на два коммутатора, получая активную резервную схему без STP-блокировки одного из uplink. Коммутаторы синхронизируют информацию о LAG, MAC и ARP через peer-link, а для обнаружения разделения используют keepalive-линк. Peer-link — это не обычный user-uplink: он должен иметь достаточную пропускную способность и изолированный путь, чтобы при отказе одного коммутатора трафик мог пройти через него.',
                },
                {
                  type: 'p',
                  text: 'В отличие от стека/шасси, где два устройства становятся одним control plane, MLAG сохраняет два control plane. Это даёт быстрее обновляться и меньше зависит от одного супервизора, но требует синхронизации state и защиты от split-brain. При потере peer-link и keepalive оба коммутатора могут считать себя активными; правильная политика (например, блокировать часть портов) должна быть определена заранее. Orphan-порт — порт, подключённый только к одному члену MLAG; он может быть заблокирован STP или, наоборот, остаться единственным путём для отдельного хоста, поэтому такие подключения проектируют отдельно.',
                },
                {
                  type: 'mermaid',
                  caption: 'MLAG: сервер с LACP на два коммутатора',
                  code: `flowchart LR
  S["Сервер: bond0 (LACP)"] -->|"link 1"| A["Switch A"]
  S -->|"link 2"| B["Switch B"]
  A ---|"peer-link + keepalive"| B
  A -->|"uplink"| SP["Spine / L3"]
  B -->|"uplink"| SP`,
                },
                {
                  type: 'table',
                  caption: 'MLAG и stack: что выбрать',
                  head: ['Критерий', 'MLAG/vPC', 'Stack/шасси'],
                  rows: [
                    ['Control plane', 'Два независимых', 'Один общий'],
                    ['Сходимость при отказе', 'Зависит от peer-link и policy', 'Переключение на резервный супервизор'],
                    ['Обновления', 'Можно обновлять по одному', 'Часто требует простоя или hitless-механизма'],
                    ['Сложность', 'Peer-link, keepalive, split-brain', 'Проще логически, но зависимость от одного ПО'],
                    ['LACP к серверу', 'Один логический партнёр', 'Один логический партнёр'],
                  ],
                },
                {
                  type: 'note',
                  text: 'MLAG не устраняет необходимость в STP на L2-домене. Peer-link обычно передаёт BPDU, а при отказе peer-link один из коммутаторов должен перестать быть активным для LAG, чтобы не образовать петлю. Проверяйте, как платформа обрабатывает BPDU через peer-link, и не смешивайте произвольные производители без тестирования.',
                },
              ],
            },
            {
              id: 'netadv-l4-s4',
              title: 'Диагностика LACP и L2: методика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'При проблеме с LAG разделите диагностику на три уровня: физический линк, протокол LACP и данные. Физически проверьте скорость, дуплекс, оптику, ошибки CRC и flap. На уровне LACP — режим, system ID, ключ, selected/standby, счётчики LACPDU. На уровне данных — VLAN/trunk, хеш, счётчики по членам и загрузку. Не начинайте с изменения режима LACP на живой сети: сначала соберите show lacp neighbor с обоих концов и сравните system ID и port state.',
                },
                {
                  type: 'p',
                  text: 'Если один член в standby, это может быть нормально, если active-портов уже максимум. Если же selected только один, а второй постоянно исключается, проверьте одинаковость конфигурации: trunk allowed, native VLAN, speed/duplex, LACP rate. Если LAG поднят, но трафик не ходит, проверьте согласованность VLAN на обоих концах и не блокирует ли STP logical port. Если страдает производительность, смотрите перекос по членам и ошибки, а не только общий throughput.',
                },
                {
                  type: 'table',
                  caption: 'Диагностика LACP: симптом → проверка',
                  head: ['Симптом', 'Что проверить', 'Команда/инструмент'],
                  rows: [
                    ['LAG не поднимается', 'Режим active/passive, system ID, скорости', 'show lacp neighbor, show etherchannel summary'],
                    ['Один член standby', 'Максимум active, конфиг member-портов', 'show lacp neighbor, show interfaces switchport'],
                    ['LAG up, данных нет', 'VLAN/trunk, STP, MAC limit', 'show interfaces trunk, show spanning-tree'],
                    ['Перекос нагрузки', 'hash policy, число flow', 'Счётчики членов, ethtool -S, анализ flow'],
                    ['Ошибки CRC/input errors', 'Кабель, оптика, порт, скорость', 'show interfaces counters errors, ethtool -S'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Команды сбора данных',
                  code: `# Linux
ip -s link show bond0
cat /proc/net/bonding/bond0
ethtool -S eth0 | grep -Ei 'crc|error|drop'
tcpdump -eni bond0 -c 20

# Cisco IOS
show etherchannel summary
show lacp neighbor
show lacp counters
show interfaces Port-channel10
show interfaces GigabitEthernet1/0/1 counters errors`,
                },
                {
                  type: 'note',
                  text: 'После изменения LAG не проверяйте только «ping прошёл». Проверьте загрузку всех членов, отсутствие ошибок, selected-статус и путь возврата. При LACP-работках на production лучше иметь out-of-band доступ и заранее согласованный план отката.',
                },
              ],
            },
            {
              id: 'netadv-l4-s5',
              title: 'Проверка: условия рабочего LACP',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие условия нужны, чтобы LACP-агрегация работала корректно?',
                options: [
                  { id: 'a', text: 'Совпадают скорость/дуплекс и физическая среда членов' },
                  { id: 'b', text: 'На обеих сторонах включён LACP, и хотя бы одна сторона находится в режиме active' },
                  { id: 'c', text: 'Все члены имеют согласованную VLAN/trunk-конфигурацию' },
                  { id: 'd', text: 'Обе стороны обязаны использовать одинаковую xmit_hash_policy' },
                  { id: 'e', text: 'Достаточно статического LAG с одной стороны и LACP с другой' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'LACP требует физической совместимости, корректных режимов (active/active или active/passive) и одинакового профиля VLAN на членах. Политика хеширования локальна для исходящего трафика и не обязана совпадать. Статический LAG с одной стороны и LACP с другой — типичная ошибка, из-за которой канал не поднимается или работает нестабильно.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'network-engineering-advanced-m2',
      title: 'L3: адресация, NAT, OSPF, BGP и ECMP',
      lessons: [
        {
          id: 'netadv-l5',
          title: 'IPv4/IPv6, CIDR, VLSM и планирование адресации',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l5-s1',
              title: 'CIDR, VLSM и границы подсети',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'IPv4-адрес — 32 бита, маска задаёт, сколько старших бит относятся к сети. Запись /24 означает 24 бита сети и 8 бит хоста. Адрес сети — все биты хоста равны нулю, broadcast — все единицы; для обычной подсети их нельзя назначать интерфейсам. Для /24 это 256 адресов и 254 usable. Для /31 по RFC 3021 можно использовать оба адреса на point-to-point линке, а /32 — один адрес на loopback или любой интерфейс без широковещательного домена. Эти исключения нужно учитывать в калькуляторах и автоматизации.',
                },
                {
                  type: 'p',
                  text: 'VLSM позволяет нарезать одну сеть на подсети разного размера: сначала выделяйте самые крупные блоки, затем меньшие, чтобы избежать фрагментации. Агрегация работает в обратную сторону: несколько смежных /24 можно объявить одним /22, если они выровнены по границе. Планирование адресов — это не только «хватит ли адресов», но и предсказуемость: единый план для площадок, зон безопасности, management, loopback и транзитов упрощает ACL, firewall, маршрутизацию и поиск хоста.',
                },
                {
                  type: 'table',
                  caption: 'Размеры IPv4-подсетей',
                  head: ['Префикс', 'Адресов всего', 'Usable обычно', 'Типичное применение'],
                  rows: [
                    ['/24', '256', '254', 'Пользовательский или серверный сегмент'],
                    ['/25', '128', '126', 'Небольшой сегмент'],
                    ['/26', '64', '62', 'DMZ или сегмент сервисов'],
                    ['/27', '32', '30', 'Небольшая зона, management'],
                    ['/29', '8', '6', 'Point-to-point или небольшая сеть'],
                    ['/31', '2', '2 (RFC 3021)', 'Транзитный линк point-to-point'],
                    ['/32', '1', '1', 'Loopback, anycast, host route'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Расчёт сети и разбиения через Python',
                  code: `python3 -c 'import ipaddress as ip; n = ip.ip_network("10.20.0.0/22"); print(n, n.num_addresses); print(*n.subnets(new_prefix=24), sep="\\n")'

# iproute2: какой маршрут выберет ядро
ip route get 10.20.2.15
ip -4 route show table all

# Проверка, входит ли адрес в сеть
python3 -c 'import ipaddress as ip; print(ip.ip_address("10.20.2.15") in ip.ip_network("10.20.0.0/22"))'`,
                },
                {
                  type: 'note',
                  text: 'Не используйте /24 «по привычке» для транзитных линков и loopback: это быстро приводит к нехватке адресов и раздуванию таблиц маршрутизации. /31 и /32 поддерживаются современными платформами, но проверяйте совместимость с конкретным оборудованием и средствами мониторинга. Для IPv6 планируйте /64 на каждый L2-сегмент.',
                },
              ],
            },
            {
              id: 'netadv-l5-s2',
              title: 'IPv6: адресация, SLAAC и DHCPv6',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'IPv6-адрес — 128 бит. Глобальные unicast-адреса (GUA) находятся в 2000::/3, unique local (ULA) — в fc00::/7, link-local — в fe80::/10, multicast — в ff00::/8. Link-local адрес обязателен на каждом IPv6-интерфейсе и используется для Neighbor Discovery; он не маршрутизируется. Loopback — ::1, unspecified — ::. Стандартная длина префикса для LAN — /64: это нужно для SLAAC, где 64 бита интерфейсного идентификатора формируются автоматически. Для point-to-point линков часто берут /127, чтобы не тратить адреса и не создавать лишних соседей.',
                },
                {
                  type: 'p',
                  text: 'SLAAC — Stateless Address Autoconfiguration: хост получает префикс из Router Advertisement и формирует адрес сам. DHCPv6 может выдавать адреса, DNS и другие параметры, но в IPv6 он не обязателен для базовой адресации. Флаги RA управляют поведением: M (managed) указывает использовать DHCPv6 для адресов, O (other) — для прочих параметров, A (autonomous) разрешает SLAAC. На практике встречаются сети только SLAAC, SLAAC + DHCPv6 для DNS и сети только DHCPv6; главное — чтобы флаги и серверы были согласованы, иначе хосты получат адрес, но не получат DNS или маршрут.',
                },
                {
                  type: 'table',
                  caption: 'Типы IPv6-адресов',
                  head: ['Диапазон', 'Назначение', 'Маршрутизация'],
                  rows: [
                    ['2000::/3', 'Global Unicast', 'Глобальная'],
                    ['fc00::/7', 'Unique Local', 'Только внутри организации'],
                    ['fe80::/10', 'Link-Local', 'Только в пределах линка'],
                    ['ff00::/8', 'Multicast', 'По scope, включая ff02::/16'],
                    ['::1/128', 'Loopback', 'Локально на узле'],
                    ['::/128', 'Unspecified', 'Не используется как адрес назначения'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'IPv6 на Linux',
                  code: `ip -6 addr show
ip -6 route show
ip -6 neigh show
sysctl net.ipv6.conf.all.forwarding
sysctl net.ipv6.conf.eth0.accept_ra

ping -6 -c 2 2001:db8:10::10
tracepath -6 2001:db8:20::10`,
                },
                {
                  type: 'note',
                  text: 'IPv6-заголовок фиксированной длины 40 байт, но расширения (Hop-by-Hop, Routing, Fragment, Destination Options) идут цепочкой. Маршрутизаторы не фрагментируют IPv6-пакеты: отправитель должен узнать PMTU или использовать минимальный MTU 1280. Если вы блокируете ICMPv6 целиком, ломаются Neighbor Discovery, DAD и Path MTU Discovery. Минимально разрешите ICMPv6 types 133–137 (RS/RA/NS/NA/Redirect) и Packet Too Big.',
                },
              ],
            },
            {
              id: 'netadv-l5-s3',
              title: 'Neighbor Discovery, RA и dual-stack',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Neighbor Discovery Protocol (NDP) заменяет ARP и часть ICMP Router Discovery. Хост отправляет Neighbor Solicitation на solicited-node multicast адрес цели; узел отвечает Neighbor Advertisement. Duplicate Address Detection проверяет уникальность адреса до его использования. Router Solicitation запрашивает Router Advertisement, а маршрутизатор периодически рассылает RA с префиксом, default route, флагами и таймерами. Neighbor Unreachability Detection отслеживает достижимость соседа; при отсутствии подтверждения запись переходит в stale/probe и может быть удалена.',
                },
                {
                  type: 'p',
                  text: 'Dual-stack — одновременная работа IPv4 и IPv6 на интерфейсах и в DNS. Это самый предсказуемый путь миграции: приложение выбирает адрес через Happy Eyeballs, а сеть должна одинаково хорошо маршрутизировать оба семейства. Не забывайте про IPv6 в firewall, ACL, мониторинге и DDoS-защите: часто IPv4-политика строгая, а IPv6 открыт по умолчанию. Отдельная проблема — несколько RA-маршрутизаторов в сегменте: хост может получить несколько default route и выбрать не тот; используйте RA Guard или фильтрацию там, где это поддерживается.',
                },
                {
                  type: 'table',
                  caption: 'Флаги Router Advertisement',
                  head: ['Флаг', 'Значение', 'Что делает хост'],
                  rows: [
                    ['M', 'Managed', 'Запрашивает адреса по DHCPv6'],
                    ['O', 'Other config', 'Запрашивает DNS и другие параметры по DHCPv6'],
                    ['A', 'Autonomous', 'Формирует адрес по SLAAC из префикса'],
                    ['L', 'On-link', 'Считает префикс доступным в локальном линке'],
                    ['R', 'Router', 'Указывает, что отправитель — маршрутизатор по умолчанию'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Минимальный radvd для учебного сегмента',
                  code: `interface eth0 {
    AdvSendAdvert on;
    AdvManagedFlag off;
    AdvOtherConfigFlag on;
    prefix 2001:db8:10::/64 {
        AdvOnLink on;
        AdvAutonomous on;
        AdvValidLifetime 86400;
        AdvPreferredLifetime 14400;
    };
};

ip -6 addr show dev eth0
ip -6 route show default
ip -6 neigh show`,
                },
                {
                  type: 'note',
                  text: 'RA — это доверие. Если в сегменте есть недоверенный хост, он может объявить себя маршрутизатором и увести трафик. RA Guard на коммутаторе пропускает RA только от доверенных портов. В облачных VPC и Kubernetes проверяйте, кто именно раздаёт IPv6-префиксы и не конфликтуют ли SLAAC и DHCPv6.',
                },
              ],
            },
            {
              id: 'netadv-l5-s4',
              title: 'План адресации, IPv6 и автоматическая проверка',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Хороший план адресации — иерархический и документированный. Для IPv4: отдельные блоки под loopback, транзиты, management, пользовательские сегменты, серверы, DMZ, cloud и резерв. Для IPv6: /48 или /56 на площадку, /64 на каждый L2-сегмент, /127 на point-to-point, /128 на loopback. Внутри /48 полезно кодировать функцию и площадку в старших битах, но не пытайтесь втиснуть в адрес всю топологию: она меняется быстрее, чем IP-план. Документируйте назначение, владельца, VLAN/VRF и дату в IPAM.',
                },
                {
                  type: 'p',
                  text: 'Проверяйте план автоматически до того, как он попадёт в конфигурацию: пересечения подсетей, дубликаты VLAN, адреса сети/broadcast на интерфейсах, неожиданные /64, loopback не /32, транзиты не /31 или /30. Для этого подходит Python ipaddress в CI или специализированный IPAM. Автоматическая проверка особенно важна при self-service выделении подсетей в Kubernetes, VPC и филиалах: ручная таблица быстро расходится с реальностью.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Проверка пересечений IPv4-блоков',
                  code: `import ipaddress

blocks = [
    ipaddress.ip_network("10.10.0.0/16"),
    ipaddress.ip_network("10.20.0.0/16"),
    ipaddress.ip_network("10.20.4.0/24"),
]
blocks.sort(key=lambda n: int(n.network_address))
for left, right in zip(blocks, blocks[1:]):
    if left.overlaps(right):
        print(f"OVERLAP: {left} and {right}")
    else:
        print(f"OK: {left} before {right}")`,
                },
                {
                  type: 'note',
                  text: 'IPv6-адреса в ACL и логах занимают больше места. В логах используйте сжатую запись, в конфигурациях — единый регистр и формат. Не полагайтесь на то, что адрес, начинающийся на 2001:db8, «точно документационный» в production: это пример, а не зарезервированное для вас пространство.',
                },
              ],
            },
            {
              id: 'netadv-l5-s5',
              title: 'Проверка: размер подсети',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько usable IPv4-адресов доступно в подсети /27 (без RFC 3021-исключений)?',
                correct: 30,
                tolerance: 0,
                placeholder: 'Число',
                explanation:
                  '/27 — это 32 адреса: 27 бит сети и 5 бит хоста. Два адреса, сети и broadcast, не назначаются интерфейсам, поэтому usable = 32 − 2 = 30.',
              },
            },
          ],
        },
        {
          id: 'netadv-l6',
          title: 'NAT, CGNAT, routing tables и policy routing',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l6-s1',
              title: 'Linux routing: RIB, FIB, LPM и policy routing',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Linux хранит маршруты в RIB, а ядро выбирает маршрут по самому длинному совпадению префикса (longest prefix match). Если есть connected-маршрут /24 и default /0, пакет в эту /24 уйдёт по connected, а не по default. Несколько маршрутов с одинаковым префиксом могут образовывать ECMP. В ip route вы видите маршруты таблицы main; ip route show table all показывает также local, default и пользовательские таблицы. Команда ip route get полезна для проверки реального решения ядра: она учитывает policy rules и выбранный маршрут.',
                },
                {
                  type: 'p',
                  text: 'Policy routing позволяет выбрать таблицу не только по адресу назначения, но и по источнику, интерфейсу, mark, DSCP. Правила ip rule проверяются по приоритету, пока не сработает совпадение; затем ищется маршрут в указанной таблице. Важно сохранять local-таблицу и connected-маршруты: если вы добавите правило, которое перехватывает всё раньше local, можно сломать доступ к собственным адресам. VRF — следующий уровень изоляции: у каждого VRF своя таблица и свои интерфейсы; это не шифрование и не firewall, а раздельные плоскости маршрутизации, которые могут использовать одинаковые адреса.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Маршруты, правила и отдельная таблица',
                  code: `ip rule show
ip route show table all
ip route get 10.20.2.15
ip route get 10.20.2.15 from 10.10.0.5

ip rule add from 10.10.0.0/24 table 100 priority 1000
ip route add default via 10.10.0.1 dev eth0 table 100
ip route show table 100

ip link add vrf-blue type vrf table 110
ip link set eth1 master vrf-blue
ip route show table 110`,
                },
                {
                  type: 'table',
                  caption: 'Типы маршрутов в Linux',
                  head: ['Тип', 'Поведение', 'Когда использовать'],
                  rows: [
                    ['unicast', 'Обычная пересылка через next-hop', 'Большинство маршрутов'],
                    ['blackhole', 'Молча отбросить пакет', 'Изоляция и защита от утечек'],
                    ['unreachable', 'Вернуть ICMP unreachable', 'Явный запрет сети'],
                    ['prohibit', 'Вернуть ICMP prohibited', 'Административный запрет'],
                    ['multipath', 'ECMP по нескольким next-hop', 'Несколько равных путей'],
                    ['throw', 'Прервать lookup и перейти к следующему правилу', 'Policy routing и исключения'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Метрика в Linux-маршруте — это приоритет при равных префиксах, а не «administrative distance» вендора. При добавлении второго default-маршрута с меньшей метрикой он станет предпочтительным, но не обязательно резервным. Для явного резервирования часто используют разные метрики и проверку доступности next-hop (BFD, скрипты health-check), а не надеются на автоматическое переключение.',
                },
              ],
            },
            {
              id: 'netadv-l6-s2',
              title: 'NAT, PAT и CGNAT: что именно подменяется',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'SNAT меняет источник пакета, DNAT — назначение. PAT (masquerade) добавляет трансляцию портов, позволяя многим внутренним хостам выходить через один публичный адрес. NAT-state хранится в conntrack: для каждого соединения запоминается исходный и преобразованный кортеж, после чего обратные пакеты денатятся автоматически. DNAT полезен для публикации сервиса на внутренний адрес, SNAT — для выхода в интернет и для устранения асимметрии. CGNAT (carrier-grade NAT) работает в диапазоне 100.64.0.0/10 и обычно выделяет абоненту не один адрес, а пул портов; это экономит IPv4, но ломает входящие соединения и усложняет логирование и геолокацию.',
                },
                {
                  type: 'p',
                  text: 'NAT не является firewall: он скрывает адреса и создаёт состояние, но не проверяет приложение. DNAT нужно применять до фильтрации, а SNAT — после; в nftables это разные base chain с хуками prerouting и postrouting. Conntrack должен видеть оба направления; асимметричный маршрут, где обратный пакет идёт мимо firewall, приведёт к сбросу или таймауту. Hairpin NAT (доступ к внутреннему серверу по внешнему адресу изнутри) требует согласованных DNAT/SNAT и часто ломается, если внутренний сервер видит запрос с внутреннего IP и отвечает напрямую.',
                },
                {
                  type: 'table',
                  caption: 'Виды NAT и типичные задачи',
                  head: ['Вид', 'Что меняет', 'Пример', 'Риск'],
                  rows: [
                    ['SNAT', 'Источник', 'Выход офиса в интернет', 'Логи теряют реальный IP'],
                    ['DNAT', 'Назначение', 'Публикация 443 на внутренний сервер', 'Нужна маршрутизация к real-IP'],
                    ['PAT/masquerade', 'Источник + порт', 'Много хостов через один IP', 'Исчерпание портов, ограничения CGNAT'],
                    ['CGNAT', 'Абонентский пул портов', 'Провайдер экономит IPv4', 'Нет входящих, сложный аудит'],
                    ['NAT64/DNS64', 'IPv6 ↔ IPv4', 'Доступ к IPv4-only сервисам', 'Не все протоколы и литеральные адреса'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'nftables: DNAT и SNAT',
                  code: `table ip nat {
    chain prerouting {
        type nat hook prerouting priority dstnat; policy accept;
        iif "wan0" tcp dport 443 dnat to 10.0.0.10:443
    }
    chain postrouting {
        type nat hook postrouting priority srcnat; policy accept;
        oif "wan0" ip saddr 10.0.0.0/8 snat to 203.0.113.5
    }
}

nft list table ip nat
conntrack -L -p tcp --dport 443
nft monitor trace`,
                },
                {
                  type: 'note',
                  text: 'При CGNAT пользователь за одним публичным IP может иметь ограниченный пул портов. Если приложение открывает много исходящих соединений, оно может исчерпать порты раньше, чем пропускную способность. Для входящих соединений CGNAT обычно не подходит: нужны проброс, обратный туннель, IPv6 или публичный адрес. Логируйте трансляцию только в пределах политики приватности, но без неё невозможно расследование инцидентов.',
                },
              ],
            },
            {
              id: 'netadv-l6-s3',
              title: 'Policy routing и VRF на практике',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Policy routing нужен, когда решения по адресу назначения недостаточно: например, трафик из пользовательского сегмента должен выходить через один провайдер, а серверный — через другой, или management-трафик должен идти через отдельный VRF. Правила задают условия (from, iif, fwmark, tos, uid), действие и таблицу. Приоритет правила — главное: правило с меньшим номером проверяется раньше. Несколько правил для одного условия могут образовывать цепочку; если в таблице нет маршрута, lookup продолжается, если не указано действие unreachable/blackhole.',
                },
                {
                  type: 'p',
                  text: 'VRF используют в multi-tenant сетях, management-доступе и разделении production/DMZ. В Linux VRF-интерфейс привязывает slave-интерфейсы к таблице; процессы могут быть запущены в VRF через ip vrf exec. Внутри VRF нужно заново настроить connected-маршруты и default; маршруты из main не видны автоматически. На коммутаторах VRF часто называют VRF-lite, если нет MPLS. Изоляция VRF не заменяет ACL: если между VRF есть leaked-маршруты, трафик может пойти между ними, и политику нужно применять отдельно.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка policy routing',
                  code: `ip rule show
ip route show table main
ip route show table 100

ip route get 8.8.8.8 from 10.10.0.5
ip route get 8.8.8.8 from 10.20.0.5

ip rule show | head -5
ip route show table local

ip vrf show
ip route show vrf vrf-blue
ip vrf exec vrf-blue ping -c 2 10.10.0.1`,
                },
                {
                  type: 'list',
                  items: [
                    'Правила policy routing храните в конфигурации как код: порядок и приоритеты должны быть воспроизводимы.',
                    'Не добавляйте правило from all lookup 100 раньше local, если не понимаете последствий для локальных адресов.',
                    'Проверяйте ip route get с реальным источником и интерфейсом: без from можно получить не тот маршрут.',
                    'Для VRF проверьте DNS, NTP, monitoring и доступ к management: они часто остаются в main и перестают работать.',
                    'Учитывайте, что conntrack и NAT должны работать в том же VRF/namespace, где проходит трафик.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Policy routing легко создать и трудно поддерживать. Если правило нужно только для одного приложения, возможно, дешевле использовать отдельный интерфейс, network namespace или явный прокси. Если без policy routing не обойтись, покройте его тестами и мониторингом: ошибка в порядке правил часто выглядит как «интернет есть, а один сервис нет».',
                },
              ],
            },
            {
              id: 'netadv-l6-s4',
              title: 'Диагностика forwarding, NAT и conntrack',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Если пакет не проходит через Linux-маршрутизатор, проверьте четыре вещи: включён ли forwarding, есть ли маршрут к источнику и назначению, не блокирует ли фильтр, и проходит ли обратный трафик через тот же stateful-узел. Для IPv4 forwarding — net.ipv4.ip_forward=1, для IPv6 — net.ipv6.conf.all.forwarding=1. Маршрут по умолчанию без forwarding приведёт к тому, что локальные ответы будут, а транзит — нет. Reverse path filtering (rp_filter) может отбросить пакет, пришедший не с того интерфейса; в асимметричных схемах его настраивают осознанно, а не просто отключают.',
                },
                {
                  type: 'p',
                  text: 'NAT-диагностика начинается с conntrack: посмотрите, появилась ли запись для соединения и какие адреса/порты в ней. Если записи нет, пакет не попал в нужный хук или его отбросили раньше. Если запись есть, но ответа нет, проверьте маршрут к real-IP и обратный NAT. nft monitor trace с трассировочным правилом помогает увидеть, какое правило приняло решение. Не оставляйте постоянную трассировку на production: она дорогая и может содержать чувствительные данные.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Диагностика маршрутизации и NAT',
                  code: `sysctl net.ipv4.ip_forward
sysctl net.ipv4.conf.all.rp_filter
ip route get 10.20.0.10 from 10.10.0.5
ip -s link show dev wan0
nft list ruleset
conntrack -L -s 10.10.0.5
conntrack -S
nft monitor trace`,
                },
                {
                  type: 'table',
                  caption: 'Симптомы и причины',
                  head: ['Симптом', 'Вероятная причина', 'Проверка'],
                  rows: [
                    ['Локально работает, транзит нет', 'ip_forward выключен', 'sysctl net.ipv4.ip_forward'],
                    ['DNAT не срабатывает', 'Пакет идёт не через firewall или не тот hook', 'ip route get, nft list ruleset, conntrack'],
                    ['Ответ приходит, но не доставляется', 'Нет обратного маршрута/SNAT', 'ip route get, conntrack, tcpdump'],
                    ['Асимметричный трафик сбрасывается', 'rp_filter или stateful firewall', 'rp_filter, схема путей, conntrack'],
                    ['Порты кончились', 'PAT/CGNAT port exhaustion', 'conntrack count, порты, таймауты'],
                  ],
                },
                {
                  type: 'note',
                  text: 'NAT и firewall — разные функции. Не считайте, что NAT защищает от входящих атак: DNAT-правило может опубликовать сервис, а фильтр по умолчанию — пропустить. И наоборот, stateful firewall без NAT может работать. В дизайне явно указывайте, где выполняется трансляция, где фильтрация и где завершается TLS.',
                },
              ],
            },
            {
              id: 'netadv-l6-s5',
              title: 'Проверка: nftables и conntrack',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски о NAT в nftables.',
                text: 'DNAT выполняется в base chain с hook ____, а SNAT — в chain с hook postrouting. Состояние соединений для stateful-обработки хранит ____.',
                blanks: [
                  { accepted: ['prerouting'], hint: 'Хук до принятия решения о маршруте' },
                  { accepted: ['conntrack', 'connection tracking'], hint: 'Подсистема отслеживания соединений в ядре Linux' },
                ],
                explanation:
                  'DNAT нужно применять до выбора маршрута, поэтому это prerouting. SNAT выполняется после маршрутизации, в postrouting. Состояние соединений хранит conntrack; на него опираются stateful firewall и обратная трансляция.',
              },
            },
          ],
        },
        {
          id: 'netadv-l7',
          title: 'OSPF: LSDB, зоны, стоимость и диагностика',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l7-s1',
              title: 'Link-state, LSDB и SPF',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OSPF — link-state протокол: каждый маршрутизатор описывает свои интерфейсы и соседей в LSA, распространяет их по области и строит одинаковую Link-State Database. Затем алгоритм Дейкстры (SPF) вычисляет кратчайшие пути от себя до всех сетей. В отличие от distance-vector, OSPF не доверяет «слухам» соседа о маршруте: он видит топологию целиком в пределах области. Цена — больше памяти и CPU на LSDB/SPF, поэтому сеть делят на области, чтобы ограничить распространение LSA и пересчёт.',
                },
                {
                  type: 'mermaid',
                  caption: 'OSPF: backbone Area 0 и периферийные области',
                  code: `flowchart TB
  subgraph A0["Area 0 — backbone"]
    R1["R1 ABR"]
    R2["R2 ABR"]
    R3["R3 internal"]
  end
  subgraph A1["Area 1"]
    R4["R4 internal"]
  end
  subgraph A2["Area 2"]
    R5["R5 internal"]
  end
  R4 --- R1
  R5 --- R2
  R1 --- R2
  R2 --- R3`,
                },
                {
                  type: 'list',
                  items: [
                    'Type 1 — Router LSA: интерфейсы и связи маршрутизатора внутри области.',
                    'Type 2 — Network LSA: broadcast/NBMA сегмент и его DR.',
                    'Type 3 — Summary LSA: сети из других областей, анонсирует ABR.',
                    'Type 4 — ASBR Summary: путь к ASBR, анонсирует ABR.',
                    'Type 5 — External LSA: внешние сети, анонсирует ASBR.',
                    'Type 7 — NSSA External: внешние маршруты внутри NSSA, транслируются в Type 5 на ABR.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Все области должны иметь связь с Area 0. Если область не имеет физического ABR в backbone, используют virtual link, но это костыль, а не архитектура. ABR должен иметь интерфейс хотя бы в Area 0 и в другой области; иначе он не будет выполнять суммирование между областями.',
                },
              ],
            },
            {
              id: 'netadv-l7-s2',
              title: 'Соседство, DR/BDR и сетевые типы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OSPF устанавливает adjacency через обмен Hello и синхронизацию LSDB. На broadcast-сегментах выбираются Designated Router и Backup Designated Router, чтобы все маршрутизаторы не образовывали полную сеть соседств. DR election не преэмптивен: если появился маршрутизатор с более высоким приоритетом, он не заберёт роль, пока текущий DR не выйдет из строя. На point-to-point линках DR не нужен; network type должен совпадать с обеих сторон, иначе соседство может застрять. Приоритет 0 запрещает устройству быть DR/BDR.',
                },
                {
                  type: 'table',
                  caption: 'Состояния соседства OSPF',
                  head: ['Состояние', 'Что происходит', 'Нормально ли'],
                  rows: [
                    ['Down', 'Hello ещё не получен', 'Нет, если сосед должен быть'],
                    ['Init', 'Hello получен, но наш RID не упомянут', 'Проблема односторонней связи'],
                    ['2-Way', 'Двусторонняя связь установлена', 'Да для DROther-DROther'],
                    ['ExStart', 'Согласование master/slave и sequence', 'Застревание — часто MTU'],
                    ['Exchange', 'Обмен DD-пакетами', 'Застревание — MTU/ошибки'],
                    ['Loading', 'Запрос и получение LSR/LSU', 'Долго — потеря пакетов или LSDB'],
                    ['Full', 'LSDB синхронизирована', 'Да для полноценного adjacency'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'OSPF в стиле Cisco IOS',
                  code: `interface GigabitEthernet0/1
 description TRANSIT-to-core
 ip address 10.0.1.1 255.255.255.252
 ip ospf 1 area 0
 ip ospf network point-to-point
 ip ospf cost 10
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 OSPF-Lab-Key-2026
!
router ospf 1
 router-id 10.0.0.1
 passive-interface default
 no passive-interface GigabitEthernet0/1
 auto-cost reference-bandwidth 10000
 area 0 authentication message-digest
!
show ip ospf neighbor
show ip ospf interface brief
show ip route ospf`,
                },
                {
                  type: 'note',
                  text: 'MTU mismatch — классическая причина застревания на ExStart/Exchange. OSPF может пытаться игнорировать MTU (ip ospf mtu-ignore), но это скрывает проблему, а не решает её: большие LSDB-пакеты могут теряться. Лучше выровнять MTU на линке. Также проверьте, что RID уникальны: дубликат router-id ломает соседство и LSDB.',
                },
              ],
            },
            {
              id: 'netadv-l7-s3',
              title: 'Дизайн зон, стоимость и масштабирование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Стоимость OSPF по умолчанию считается как reference bandwidth / bandwidth интерфейса. При reference 100 Мбит/с все интерфейсы от 100 Мбит/с и выше получают cost 1, поэтому выбор пути на 1G/10G становится произвольным. Задайте reference bandwidth выше максимальной скорости в сети (например, 10000 или 100000 Мбит/с) и явно проверьте cost на транзитах. Суммирование на ABR (area range) уменьшает число LSA в backbone, но может скрыть более специфичные маршруты и усложнить трассировку; применяйте его после стабилизации дизайна адресации.',
                },
                {
                  type: 'p',
                  text: 'Stub-область не принимает внешние LSA Type 5 и использует default route от ABR; totally stubby дополнительно блокирует summary LSA. NSSA нужна, когда область должна иметь внешние маршруты через ASBR, но не должна принимать Type 5 из backbone; Type 7 транслируется в Type 5 на ABR. Выбор типа области — компромисс между размером LSDB и гибкостью. Не делайте все области stub «для оптимизации»: если в них есть ASBR или нужны внешние маршруты, конфигурация станет хрупкой.',
                },
                {
                  type: 'table',
                  caption: 'Типы областей OSPF',
                  head: ['Тип', 'Принимает Type 5', 'Особенность'],
                  rows: [
                    ['Normal', 'Да', 'Полный набор LSA'],
                    ['Stub', 'Нет', 'Default route от ABR'],
                    ['Totally stubby', 'Нет', 'Default route, минимум summary LSA'],
                    ['NSSA', 'Нет, но есть Type 7', 'Внешние маршруты через ASBR внутри области'],
                    ['Backbone', 'Да', 'Area 0, связывает все области'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Суммирование и внешние маршруты',
                  code: `router ospf 1
 router-id 10.0.0.1
 auto-cost reference-bandwidth 10000
 area 1 stub no-summary
 area 1 range 10.10.0.0 255.255.0.0
 area 2 nssa
 default-information originate always metric 100
 maximum-paths 4
!
show ip ospf database summary
show ip ospf database external
show ip ospf border-routers
show ip route 10.10.0.0 255.255.0.0`,
                },
                {
                  type: 'note',
                  text: 'ECMP в OSPF включается maximum-paths и работает по потокам, а не по пакетам. Убедитесь, что стоимости путей действительно равны и что обратный трафик также имеет ECMP; иначе stateful firewall может увидеть асимметрию. При изменении reference bandwidth пересчитайте cost на всех транзитах: иначе выбор пути может неожиданно измениться.',
                },
              ],
            },
            {
              id: 'netadv-l7-s4',
              title: 'Диагностика OSPF',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Начинайте с show ip ospf neighbor: если соседство не Full, смотрите состояние и причину. Init обычно означает одностороннюю связь: ACL, multicast, фильтр, один интерфейс passive, несовпадение area/authentication. ExStart/Exchange чаще указывает на MTU mismatch, дубликат RID или проблемы с большими пакетами. 2-Way между DROther — нормально, они не должны образовывать full adjacency. Если adjacency Full, но маршрутов нет, проверьте, анонсируется ли сеть в нужной области, не заблокирован ли маршрут фильтром и не перекрыт ли он более специфичным маршрутом.',
                },
                {
                  type: 'p',
                  text: 'Проверьте пассивные интерфейсы: интерфейс, обращённый к пользователям, должен быть passive, иначе OSPF будет рассылать Hello в сегмент и может создать лишние соседства. Проверьте area на обоих концах, network type, authentication и таймеры. При флапах смотрите логи и счётчики ошибок интерфейса: OSPF может быть лишь симптомом нестабильного линка. BFD ускоряет обнаружение отказа, но не лечит причину; включайте его после стабилизации и проверяйте, что обе стороны поддерживают одинаковые параметры.',
                },
                {
                  type: 'table',
                  caption: 'Застрявшее соседство: что проверить',
                  head: ['Состояние', 'Частые причины', 'Проверка'],
                  rows: [
                    ['Init', 'ACL/фильтр, passive, multicast, area mismatch', 'show ip ospf interface, ACL, tcpdump'],
                    ['ExStart/Exchange', 'MTU mismatch, duplicate RID, большие DD', 'show interfaces, show ip ospf, ip ospf mtu-ignore'],
                    ['2-Way', 'DROther-DROther — норма; иначе проблема DR', 'show ip ospf neighbor detail'],
                    ['Full, нет маршрутов', 'Сеть не анонсирована, фильтр, более специфичный маршрут', 'show ip ospf database, show ip route'],
                    ['Флапы', 'Нестабильный линк, CPU, BFD, таймеры', 'Логи, counters, CPU, BFD'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сбор данных OSPF',
                  code: `show ip ospf neighbor
show ip ospf neighbor detail
show ip ospf interface brief
show ip ospf interface GigabitEthernet0/1
show ip ospf database
show ip route ospf
show ip protocols
show logging | include OSPF|ADJCHG

# Захват Hello на линке
tcpdump -eni eth0 'ip proto 89' -c 20`,
                },
                {
                  type: 'note',
                  text: 'OSPF — не «включил и забыл». После изменений проверяйте соседство, LSDB, маршруты, ECMP и симметрию путей. На собеседовании ценят не перечисление состояний, а умение связать состояние с конкретной причиной: Init — односторонняя связь, ExStart — MTU/RID, 2-Way — норма для DROther.',
                },
              ],
            },
            {
              id: 'netadv-l7-s5',
              title: 'Проверка: порядок состояний OSPF',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расположите состояния соседства OSPF в порядке установления adjacency.',
                items: ['Down', 'Init', '2-Way', 'ExStart', 'Exchange', 'Loading', 'Full'],
                correct: ['Down', 'Init', '2-Way', 'ExStart', 'Exchange', 'Loading', 'Full'],
                explanation:
                  'Сначала Hello не получен (Down), затем получен Hello без нашего RID (Init), устанавливается двусторонняя связь (2-Way). После выбора DR/BDR идут ExStart и Exchange для обмена DD, затем Loading для запроса недостающих LSA и Full — LSDB синхронизирована. Для DROther-DROther состояние 2-Way является конечным и нормальным.',
              },
            },
          ],
        },
        {
          id: 'netadv-l8',
          title: 'BGP, route reflectors, ECMP и безопасность',
          minutes: 50,
          steps: [
            {
              id: 'netadv-l8-s1',
              title: 'eBGP/iBGP, атрибуты и best path',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'BGP — path-vector протокол, который работает поверх TCP/179. eBGP используется между AS, iBGP — внутри одной AS. AS_PATH предотвращает петли: маршрут с собственным AS в AS_PATH отвергается. Основные атрибуты: ORIGIN, AS_PATH, NEXT_HOP, LOCAL_PREF, MED, communities. Порядок best path зависит от вендора, но классически: highest weight, highest LOCAL_PREF, locally originated, shortest AS_PATH, lowest ORIGIN, lowest MED (при сравнении от одного соседнего AS), eBGP over iBGP, lowest IGP metric to NEXT_HOP, oldest route, lowest RID, lowest peer address. Для iBGP NEXT_HOP по умолчанию не меняется, поэтому маршрутизатор должен иметь IGP-доступность к next-hop или использовать next-hop-self.',
                },
                {
                  type: 'p',
                  text: 'BGP не выбирает маршрут по «кратчайшему пути» в смысле OSPF: AS_PATH — это политика и длина по AS, а не задержка. LOCAL_PREF управляет исходящим трафиком внутри AS, MED — попытка повлиять на входящий трафик, но MED часто игнорируется или сравнивается только между маршрутами от одного соседа. Communities позволяют помечать маршруты (no-export, blackhole, traffic engineering) и применять политику на границе. Не смешивайте IGP-метрику с BGP best path: IGP metric используется только как один из критериев после атрибутов.',
                },
                {
                  type: 'table',
                  caption: 'Основные атрибуты BGP',
                  head: ['Атрибут', 'Тип', 'На что влияет'],
                  rows: [
                    ['ORIGIN', 'Well-known mandatory', 'Источник маршрута: IGP, EGP, incomplete'],
                    ['AS_PATH', 'Well-known mandatory', 'Петли и длина по AS'],
                    ['NEXT_HOP', 'Well-known mandatory', 'Куда отправлять трафик'],
                    ['LOCAL_PREF', 'Well-known discretionary', 'Предпочтение исходящего маршрута внутри AS'],
                    ['MED', 'Optional non-transitive', 'Входящий трафик, обычно между AS'],
                    ['Communities', 'Optional transitive', 'Политики и теги маршрутов'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'eBGP-сессия и импорт',
                  code: `router bgp 65001
 bgp router-id 192.0.2.1
 neighbor 198.51.100.1 remote-as 65010
 neighbor 198.51.100.1 description TRANSIT-65010
 neighbor 198.51.100.1 ttl-security hops 1
 neighbor 198.51.100.1 password BGP-Lab-2026
 address-family ipv4 unicast
  neighbor 198.51.100.1 activate
  neighbor 198.51.100.1 route-map TRANSIT-IN in
  neighbor 198.51.100.1 route-map TRANSIT-OUT out
  network 192.0.2.0 mask 255.255.255.0
 exit-address-family
show bgp ipv4 unicast summary
show bgp ipv4 unicast 198.51.100.0/24 bestpath`,
                },
                {
                  type: 'note',
                  text: 'BGP-сессия может быть Established, но маршруты не проходить из-за политики. Проверяйте не только состояние peer, но и полученные/принятые/отправленные префиксы. Атрибут NEXT_HOP должен быть достижим; чёрная дыра часто выглядит как «BGP есть, а трафика нет».',
                },
              ],
            },
            {
              id: 'netadv-l8-s2',
              title: 'Route reflectors и масштабирование iBGP',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'iBGP требует, чтобы маршрут, полученный от одного iBGP-соседа, был передан другому только при полной сети соседств: иначе возникают петли. Полная mesh-сеть растёт как O(n²), поэтому в крупных AS используют route reflectors (RR) или confederations. RR отражает маршруты между клиентами и non-clients, добавляя ORIGINATOR_ID и CLUSTER_LIST для предотвращения петель. Клиент RR должен иметь iBGP-сессию с RR; RR — не «маршрутизатор-посредник» для трафика, он только распространяет BGP-маршруты.',
                },
                {
                  type: 'p',
                  text: 'Обычно ставят два RR в разных точках сети и делают их клиентами друг друга, чтобы каждый имел полный набор маршрутов. RR должен иметь IGP-доступность ко всем loopback-адресам клиентов и next-hop. Если RR получает eBGP-маршрут и передаёт его iBGP-клиентам, NEXT_HOP нужно сделать достижимым (next-hop-self) или сохранить и обеспечить IGP-маршрут к внешнему next-hop. CLUSTER_LIST растёт при отражении между кластерами; CLUSTER_ID должен быть уникальным для каждого кластера. ADD-PATH позволяет передавать несколько путей к одному префиксу, что важно для ECMP и резервирования.',
                },
                {
                  type: 'mermaid',
                  caption: 'Route reflectors: клиенты и резервный RR',
                  code: `flowchart LR
  RR1["RR1: 10.255.0.1"] --- C1["Клиент 1"]
  RR1 --- C2["Клиент 2"]
  RR2["RR2: 10.255.0.2"] --- C1
  RR2 --- C2
  RR1 ---|"iBGP"| RR2
  RR1 ---|"eBGP"| E["Внешний peer"]`,
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Route reflector в стиле Cisco IOS',
                  code: `router bgp 65000
 bgp router-id 10.255.0.1
 neighbor 10.255.0.2 remote-as 65000
 neighbor 10.255.0.2 update-source Loopback0
 neighbor 10.255.0.3 remote-as 65000
 neighbor 10.255.0.3 update-source Loopback0
 neighbor 10.255.0.4 remote-as 65001
 neighbor 10.255.0.4 description eBGP-customer
 address-family ipv4 unicast
  neighbor 10.255.0.2 activate
  neighbor 10.255.0.2 route-reflector-client
  neighbor 10.255.0.3 activate
  neighbor 10.255.0.3 route-reflector-client
  neighbor 10.255.0.4 activate
  neighbor 10.255.0.4 next-hop-self
  neighbor 10.255.0.4 route-map CUSTOMER-IN in
 exit-address-family
show bgp ipv4 unicast summary
show bgp ipv4 unicast neighbors 10.255.0.2`,
                },
                {
                  type: 'note',
                  text: 'RR не должен становиться единственной точкой отказа для маршрутов. Два RR с полной связью и одинаковой политикой — минимум для production. При изменении RR-политики проверяйте, что маршруты не начали отражаться повторно и не появились петли по CLUSTER_LIST. Не используйте RR как единственное место, где хранится политика: конфигурация должна быть в IaC и версионироваться.',
                },
              ],
            },
            {
              id: 'netadv-l8-s3',
              title: 'ECMP, multipath и трафик-инжиниринг',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'ECMP позволяет установить в FIB несколько равнозначных next-hop и распределять трафик по хешу потока. BGP по умолчанию выбирает один best path; чтобы несколько путей стали ECMP, нужны maximum-paths и часто ослабление критериев (например, as-path multipath-relax), чтобы пути с разной длиной AS_PATH считались равными. Даже при ECMP один TCP-поток не делится между путями: хеш фиксирует поток на одном next-hop. Если приложение открывает один длинный поток, ECMP не даст прироста пропускной способности, а лишь резервирование.',
                },
                {
                  type: 'p',
                  text: 'Трафик-инжиниринг начинается с понимания, какой трафик входящий и исходящий. LOCAL_PREF управляет исходящим, AS_PATH prepending и MED — входящим, communities — политикой. BGP Link Bandwidth и weighted ECMP позволяют учитывать пропускную способность, но требуют поддержки на всех узлах. Не используйте AS_PATH prepending как единственный инструмент: он может создать длинные пути и ухудшить сходимость. Проверяйте, что ECMP симметричен или хотя бы не ломает stateful-устройства, и что хеш не создаёт перекос на один линк.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты управления трафиком',
                  head: ['Инструмент', 'Направление', 'Осторожность'],
                  rows: [
                    ['LOCAL_PREF', 'Исходящий', 'Влияет на всю AS, согласуйте политику'],
                    ['AS_PATH prepending', 'Входящий', 'Длинные пути, не гарантирует выбор'],
                    ['MED', 'Входящий', 'Сравнивается обычно только от одного AS'],
                    ['Communities', 'Оба', 'Нужна поддержка и единая политика'],
                    ['Link Bandwidth', 'Исходящий', 'Требует поддержки и корректных весов'],
                    ['BGP multipath', 'Исходящий', 'Только равные пути, per-flow'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'BGP multipath',
                  code: `router bgp 65000
 bgp bestpath as-path multipath-relax
 address-family ipv4 unicast
  maximum-paths 4
  maximum-paths ibgp 4
 exit-address-family
!
show ip route 198.51.100.0
show bgp ipv4 unicast 198.51.100.0/24
show ip cef 198.51.100.0 255.255.255.0 detail
show ip route summary`,
                },
                {
                  type: 'note',
                  text: 'ECMP в BGP и ECMP в IGP — разные уровни. BGP может выбрать несколько eBGP-путей, но next-hop каждого должен быть достижим через IGP. Если IGP-маршрут к next-hop один, ECMP на уровне BGP может не дать реального разделения. Проверяйте FIB/CEF, а не только вывод show bgp.',
                },
              ],
            },
            {
              id: 'netadv-l8-s4',
              title: 'Эксплуатация и безопасность BGP',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'BGP — это доверие к анонсам. Без фильтрации peer может объявить default route, чужой префикс или слишком специфичные маршруты и увести трафик. Обязательные меры: prefix-list/route-map на импорт и экспорт, максимальное число префиксов (maximum-prefix), ограничение TTL (GTSM), аутентификация сессии (MD5/TCP-AO), BFD для быстрого обнаружения отказа, логирование изменений. RPKI ROV проверяет, что AS имеет право анонсировать префикс, но не заменяет фильтры и не защищает от ошибок внутри вашей AS.',
                },
                {
                  type: 'p',
                  text: 'На импорте от транзита не пропускайте слишком специфичные маршруты и private AS, если это не нужно; на экспорте анонсируйте только свои агрегаты. Graceful Shutdown community используется для планового вывода узла: соседи понижают LOCAL_PREF и переключают трафик до отключения. Route flap damping может подавить нестабильные маршруты, но агрессивные параметры опасны: нестабильный, но нужный префикс может быть подавлен надолго. Для плановых работ лучше использовать maintenance-окно и явное управление анонсами.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Фильтрация и защита BGP-сессии',
                  code: `ip prefix-list TRANSIT-IN seq 5 permit 0.0.0.0/0 le 24
ip prefix-list TRANSIT-IN seq 100 deny 0.0.0.0/0 le 32
ip prefix-list OUR-OUT seq 10 permit 192.0.2.0/24
ip prefix-list OUR-OUT seq 100 deny 0.0.0.0/0 le 32
!
router bgp 65001
 neighbor 198.51.100.1 remote-as 65010
 neighbor 198.51.100.1 prefix-list TRANSIT-IN in
 neighbor 198.51.100.1 prefix-list OUR-OUT out
 neighbor 198.51.100.1 maximum-prefix 900000 90 restart 30
 neighbor 198.51.100.1 ttl-security hops 1
 neighbor 198.51.100.1 password BGP-Lab-2026
 address-family ipv4 unicast
  neighbor 198.51.100.1 activate
 exit-address-family
!
show bgp ipv4 unicast summary
show bgp ipv4 unicast neighbors 198.51.100.1
show ip prefix-list TRANSIT-IN`,
                },
                {
                  type: 'table',
                  caption: 'Контроли BGP',
                  head: ['Контроль', 'Что защищает', 'Ограничение'],
                  rows: [
                    ['Prefix-list', 'От чужих и слишком специфичных префиксов', 'Требует актуального реестра'],
                    ['maximum-prefix', 'От переполнения таблицы и утечки', 'Может отключить сессию при росте'],
                    ['TTL security', 'От поддельных BGP-пакетов не с соседнего линка', 'Только для eBGP на одном хопе'],
                    ['RPKI ROV', 'От анонса чужих префиксов', 'Не заменяет политику и фильтры'],
                    ['BFD', 'Быстрое обнаружение отказа', 'Не заменяет BGP-таймеры полностью'],
                    ['Graceful Shutdown', 'Плановый вывод без чёрной дыры', 'Требует поддержки community'],
                  ],
                },
                {
                  type: 'note',
                  text: 'BGP-инцидент часто начинается с одного неверного анонса. Имейте готовый playbook: проверить изменения, отфильтровать подозрительные префиксы, связаться с peer, зафиксировать AS_PATH и communities. Не отключайте сессию вслепую: это может ухудшить сходимость. Для eBGP-пиров с несколькими линками используйте BFD и проверяйте, что трафик не уходит в чёрную дыру.',
                },
              ],
            },
            {
              id: 'netadv-l8-s5',
              title: 'Проверка: BGP и route reflectors',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о BGP, ECMP и route reflectors верны?',
                options: [
                  { id: 'a', text: 'iBGP требует полной mesh-сети или использования route reflectors/confederations' },
                  { id: 'b', text: 'Route reflector добавляет ORIGINATOR_ID и CLUSTER_LIST для предотвращения петель' },
                  { id: 'c', text: 'MED по умолчанию сравнивается между маршрутами от разных соседних AS' },
                  { id: 'd', text: 'ECMP распределяет трафик по потокам, поэтому один TCP-поток обычно не делится между путями' },
                  { id: 'e', text: 'Для eBGP next-hop по умолчанию меняется на адрес граничного маршрутизатора' },
                ],
                correct: ['a', 'b', 'd', 'e'],
                explanation:
                  'iBGP требует полной mesh или RR/confederation. RR использует ORIGINATOR_ID и CLUSTER_LIST. MED по умолчанию сравнивается только между маршрутами от одного соседнего AS, поэтому вариант c неверен. ECMP работает per-flow, а eBGP по умолчанию устанавливает next-hop на себя.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'network-engineering-advanced-m3',
      title: 'Overlay-сети, туннели, VPN, TLS/PKI и DNS',
      lessons: [
        {
          id: 'netadv-l9',
          title: 'VXLAN и EVPN: overlay для ЦОД',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l9-s1',
              title: 'VXLAN: VNI, VTEP и инкапсуляция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'VXLAN инкапсулирует внутренний Ethernet-кадр в UDP/IP и добавляет 8-байтовый VXLAN-заголовок с 24-битным VNI. VNI позволяет иметь до 16 миллионов сегментов, а VTEP — устройство, которое выполняет инкапсуляцию и декапсуляцию. Внешний IP-адрес VTEP принадлежит underlay-сети; внутренние MAC и VLAN арендатора не видны транзитным маршрутизаторам. Overhead для IPv4 составляет около 50 байт: 20 IP + 8 UDP + 8 VXLAN + 14 внешнего Ethernet. Поэтому под VXLAN обычно поднимают MTU 1600+ или уменьшают MTU арендатора, иначе PMTU-проблемы проявятся на фрагментированных или больших пакетах.',
                },
                {
                  type: 'p',
                  text: 'VXLAN не имеет собственного control plane для изучения MAC. В flood-and-learn варианте BUM-трафик (broadcast, unknown unicast, multicast) реплицируется через multicast-группу underlay или через список remote VTEP (head-end replication). Unicast после изучения MAC отправляется напрямую VTEP назначения. EVPN заменяет flood-and-learn контролируемым BGP-распространением MAC/IP и существенно снижает объём BUM-трафика. При этом VXLAN остаётся data plane, а EVPN — control plane.',
                },
                {
                  type: 'mermaid',
                  caption: 'VXLAN: overlay поверх routed underlay',
                  code: `flowchart LR
  VM1["VM A: 10.1.1.10"] --> LEAF1["Leaf 1 VTEP"]
  VM2["VM B: 10.1.2.20"] --> LEAF2["Leaf 2 VTEP"]
  LEAF1 -->|"VXLAN/UDP 4789"| SPINE["Underlay: spine"]
  LEAF2 -->|"VXLAN/UDP 4789"| SPINE
  SPINE -->|"ECMP"| LEAF1
  SPINE -->|"ECMP"| LEAF2`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'VXLAN-интерфейс и FDB в Linux',
                  code: `ip link add vxlan100 type vxlan id 100 dstport 4789 local 10.255.0.11 nolearning
ip link set vxlan100 master br100
ip link set vxlan100 up
ip -d link show vxlan100

# Flood-запись для BUM и удалённый VTEP
bridge fdb append 00:00:00:00:00:00 dev vxlan100 dst 10.255.0.12
bridge fdb show dev vxlan100
bridge fdb show dev vxlan100 | grep -v permanent`,
                },
                {
                  type: 'note',
                  text: 'VNI — локально значимый идентификатор. Если на разных площадках один и тот же VNI означает разные сегменты, при L2-расширении возникнет смешение. EVPN route target и политика импорта/экспорта должны соответствовать модели арендатора. Не расширяйте один broadcast-домен на десятки площадок без крайней необходимости: это увеличивает BUM и ухудшает сходимость.',
                },
              ],
            },
            {
              id: 'netadv-l9-s2',
              title: 'EVPN: route types и управление MAC/IP',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'EVPN использует BGP с AFI 25 (L2VPN) и SAFI 70 (EVPN). Route Type 2 (MAC/IP Advertisement) сообщает MAC и, опционально, IP-адрес хоста; это основа MAC-таблицы и ARP suppression. Type 3 (Inclusive Multicast Ethernet Tag) определяет, куда отправлять BUM-трафик для VNI, и позволяет заменить multicast/head-end replication на управляемый список. Type 5 (IP Prefix) анонсирует IP-префиксы для L3-маршрутизации между подсетями и VNI. Type 1 и Type 4 используются для multi-homing и Ethernet Segment, обеспечивая all-active и designated forwarder.',
                },
                {
                  type: 'p',
                  text: 'EVPN может работать в L2-режиме (bridge overlay) и в L3-режиме (symmetric IRB). В symmetric IRB каждый VTEP имеет L3 VNI для маршрутизации между подсетями и L2 VNI для сегментов; трафик между подсетями инкапсулируется с L3 VNI, а MAC-адреса шлюзов могут быть распределёнными (distributed anycast gateway). В asymmetric IRB маршрутизация выполняется на ingress-VTEP, а L2 VNI несёт трафик до выхода; это проще, но требует согласованности на всех VTEP. Выбор зависит от масштаба, потребности в distributed gateway и поддержки платформы.',
                },
                {
                  type: 'table',
                  caption: 'Основные EVPN route types',
                  head: ['Type', 'Название', 'Назначение'],
                  rows: [
                    ['1', 'Ethernet Auto-Discovery', 'Multi-homing, fast convergence, aliasing'],
                    ['2', 'MAC/IP Advertisement', 'MAC, IP, ARP suppression, MAC mobility'],
                    ['3', 'Inclusive Multicast', 'BUM-трафик для VNI, IMET route'],
                    ['4', 'Ethernet Segment', 'Выбор designated forwarder для сегмента'],
                    ['5', 'IP Prefix', 'L3-префиксы для межподсетевой маршрутизации'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'EVPN в FRR: BGP-адресное семейство',
                  code: `router bgp 65000
 bgp router-id 10.255.0.11
 neighbor 10.255.0.12 remote-as 65000
 neighbor 10.255.0.12 update-source lo
 address-family l2vpn evpn
  neighbor 10.255.0.12 activate
  neighbor 10.255.0.12 send-community extended
  advertise-all-vni
 exit-address-family
!
show bgp l2vpn evpn summary
show bgp l2vpn evpn route type macip
show evpn vni
show evpn mac vni 100`,
                },
                {
                  type: 'note',
                  text: 'EVPN route type 2 несёт MAC и IP, но не заменяет ARP suppression автоматически. ARP suppression требует, чтобы VTEP знал IP-MAC привязку и отвечал на ARP-запрос локально; это снижает BUM, но добавляет требования к контролю за устареванием и mobility. При перемещении VM между VTEP используйте MAC mobility sequence и проверяйте, что старые записи вытесняются корректно.',
                },
              ],
            },
            {
              id: 'netadv-l9-s3',
              title: 'Дизайн underlay и распределённый шлюз',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Overlay не отменяет требований к underlay. Underlay должен обеспечивать IP-доступность loopback-адресов VTEP, ECMP и быструю сходимость. Обычно используют eBGP на spine-leaf: leaf объявляет loopback /32, spine передаёт маршруты, ECMP даёт активное использование всех линков. VXLAN-трафик хешируется по внешним IP и UDP-порту; если хеш-политика игнорирует внутренние поля, один VNI или пара VTEP могут перекосить линк. Проверяйте MTU на всём пути: underlay-интерфейсы, spine-leaf, VXLAN-интерфейсы и гостевые VM должны иметь согласованные значения.',
                },
                {
                  type: 'p',
                  text: 'Anycast VTEP и distributed anycast gateway позволяют шлюзу находиться на каждом leaf. VM может мигрировать между leaf, сохраняя IP и шлюз; MAC шлюза одинаков на всех leaf, но anycast-механизм должен гарантировать, что ответы уходят с правильного VTEP. Для этого используют одинаковый MAC/IP на SVI, синхронизацию ARP/ND и EVPN. В L3-фабрике каждый leaf может быть VTEP и маршрутизатором, а spine — только underlay. Такая схема масштабируется, но требует аккуратной политики route target и единого IPAM.',
                },
                {
                  type: 'list',
                  items: [
                    'Loopback VTEP — /32, анонсируется в underlay; резервные пути должны быть ECMP или быстрым backup.',
                    'MTU под VXLAN: 1600+ на underlay или MSS clamp/уменьшение MTU гостей; проверяйте PMTU.',
                    'Anycast gateway требует одинаковых MAC/IP шлюза и корректной синхронизации ARP/ND.',
                    'BUM-трафик в EVPN используйте через IMET/ingress replication; multicast underlay — только если он управляем.',
                    'Route target и VNI — часть модели арендатора; не смешивайте L2 и L3 VNI без плана.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверяйте underlay отдельно от overlay: если ping VTEP loopback нестабилен, EVPN будет флапать, а VXLAN — терять пакеты. Не диагностируйте overlay только по show evpn: смотрите BGP-сессии, маршруты к loopback, ECMP и MTU. В лаборатории сначала поднимите underlay и проверьте его под нагрузкой, затем добавляйте EVPN.',
                },
              ],
            },
            {
              id: 'netadv-l9-s4',
              title: 'Эксплуатация и диагностика VXLAN/EVPN',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Начинайте с underlay: доступны ли loopback VTEP, есть ли ECMP, нет ли потерь и ошибок MTU. Затем проверяйте BGP EVPN-сессии и наличие route type 2/3/5 для нужного VNI. На leaf смотрите VNI, MAC-таблицу и FDB. Если VM не видит ARP другого хоста, проверьте, есть ли route type 2 для MAC/IP и не подавлен ли ARP suppression. Если трафик идёт, но медленно, ищите перекос ECMP, BUM-шторм, большой ARP-кэш и MTU-проблемы.',
                },
                {
                  type: 'p',
                  text: 'Типичные ошибки: VNI не совпадает на концах, route target не импортируется, underlay MTU 1500 при VXLAN, неправильный router MAC для distributed gateway, отсутствие IMET route для BUM. При миграции VM проверяйте MAC mobility и очистку старых записей. В Kubernetes/OpenStack VXLAN часто используется CNI/Neutron; там добавляются свои уровни инкапсуляции (например, VXLAN внутри VXLAN), которые увеличивают overhead и требуют ещё большего MTU. Считайте байты заранее.',
                },
                {
                  type: 'table',
                  caption: 'Диагностика VXLAN/EVPN',
                  head: ['Симптом', 'Что проверить', 'Инструмент'],
                  rows: [
                    ['VM не получает ARP', 'Type 2 route, ARP suppression, VNI', 'show bgp l2vpn evpn route type macip'],
                    ['Нет связи между leaf', 'Underlay loopback, MTU, ECMP', 'ping, ip route get, traceroute'],
                    ['BUM-шторм', 'IMET/Type 3, ingress replication, multicast', 'show evpn vni, FDB'],
                    ['Пакеты теряются на больших MTU', 'VXLAN overhead, PMTU', 'ping -M do -s, tracepath'],
                    ['После миграции VM пропал MAC', 'MAC mobility, stale FDB', 'show evpn mac vni, bridge fdb'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сбор данных по VXLAN/EVPN',
                  code: `bridge fdb show dev vxlan100
ip -d link show vxlan100
ip route get 10.255.0.12

show bgp l2vpn evpn summary
show bgp l2vpn evpn route type macip
show bgp l2vpn evpn route type multicast
show evpn vni
show evpn mac vni 100

tcpdump -eni eth0 'udp port 4789' -c 20`,
                },
                {
                  type: 'note',
                  text: 'Не используйте ping между VM как единственный тест overlay. Проверьте ARP/ND, трафик между VNI, MTU 1500 и 9000, миграцию VM, отказ leaf и восстановление. Для production-фабрики важны не только «работает сейчас», но и время сходимости, поведение при split-brain и понятный runbook.',
                },
              ],
            },
            {
              id: 'netadv-l9-s5',
              title: 'Проверка: порядок инкапсуляции VXLAN',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расположите элементы от внутреннего кадра к внешнему при инкапсуляции VXLAN.',
                items: [
                  'Внутренний Ethernet-кадр арендатора',
                  'VXLAN-заголовок с VNI',
                  'UDP-заголовок с портом 4789',
                  'Внешний IP-заголовок VTEP',
                  'Внешний Ethernet-заголовок underlay',
                ],
                correct: [
                  'Внутренний Ethernet-кадр арендатора',
                  'VXLAN-заголовок с VNI',
                  'UDP-заголовок с портом 4789',
                  'Внешний IP-заголовок VTEP',
                  'Внешний Ethernet-заголовок underlay',
                ],
                explanation:
                  'VXLAN добавляет свой заголовок к внутреннему Ethernet-кадру, затем инкапсулирует его в UDP (стандартный порт 4789), внешний IP и внешний Ethernet. Overhead IPv4-варианта — около 50 байт, поэтому underlay MTU должен быть увеличен или MTU арендатора уменьшен.',
              },
            },
          ],
        },
        {
          id: 'netadv-l10',
          title: 'Туннели, IPsec/IKEv2 и WireGuard',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l10-s1',
              title: 'GRE, IPIP и VTI: туннель без шифрования',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Туннель — это логический интерфейс, который упаковывает один пакет в другой. GRE (IP protocol 47) может переносить IPv4, IPv6, multicast и не-IP протоколы; IPIP (protocol 4) — только IPv4-пакеты внутри IPv4. Оба варианта не шифруют и не аутентифицируют полезную нагрузку: GRE/IPIP применяют для инкапсуляции, маршрутизации, мультикаста и как транспорт для IPsec. VTI (virtual tunnel interface) — маршрутизируемый IPsec-интерфейс, который позволяет применить маршрут и firewall к трафику, а не описывать policy-based ACL для каждого потока.',
                },
                {
                  type: 'p',
                  text: 'У туннеля есть overhead: GRE поверх IPv4 добавляет минимум 24 байта (20 внешнего IP + 4 GRE), IPIP — 20 байт, WireGuard — 60 байт для IPv4 и 80 для IPv6, VXLAN — около 50. Если внутренний пакет 1500 байт, внешний не поместится в MTU 1500. Отсюда либо увеличенный MTU на транзите, либо уменьшение MTU туннеля и MSS clamping. Игнорирование этого приводит к «small packets work, large packets hang»: ping с маленьким размером проходит, SSH-сессия открывается, но загрузка файла или TLS-рукопожатие с большим сертификатом зависают.',
                },
                {
                  type: 'table',
                  caption: 'Overhead туннелей и типичный MTU',
                  head: ['Туннель', 'Overhead IPv4', 'MTU при 1500 underlay', 'Шифрование'],
                  rows: [
                    ['IPIP', '20 байт', '1480', 'Нет'],
                    ['GRE', '24 байта (минимум)', '1476', 'Нет'],
                    ['VXLAN', '50 байт', '1450', 'Нет'],
                    ['WireGuard', '60 байт', '1440', 'Да'],
                    ['IPsec ESP tunnel', '50–73 байта', '≈1427–1450', 'Да'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'GRE-туннель в Linux',
                  code: `ip tunnel add gre1 mode gre remote 198.51.100.2 local 203.0.113.1 ttl 64
ip link set gre1 up
ip addr add 10.99.0.1/30 dev gre1
ip link set dev gre1 mtu 1400
ip route add 10.20.0.0/16 dev gre1

ip -d link show gre1
ip route get 10.20.0.10
ping -M do -s 1372 -c 2 10.20.0.1
sysctl net.ipv4.ip_forward`,
                },
                {
                  type: 'note',
                  text: 'GRE и IPIP не защищают трафик: любой на пути видит полезную нагрузку, а подделка пакетов возможна. Для шифрования используйте IPsec или WireGuard. GRE часто блокируют на границе провайдеров; проверяйте доступность protocol 47/4, а не только UDP/443. Если туннель идёт через NAT, GRE без NAT-T может не пройти, тогда нужен IPsec/ESP over UDP 4500 или WireGuard.',
                },
              ],
            },
            {
              id: 'netadv-l10-s2',
              title: 'IPsec и IKEv2: SA, ESP и NAT-T',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'IPsec — это набор протоколов, а не один. IKEv2 (UDP 500, при NAT-T — UDP 4500) согласует IKE SA и CHILD SA: алгоритмы шифрования, целостности, DH-группу, lifetime и traffic selectors. ESP (IP protocol 50) обеспечивает шифрование и/или аутентификацию полезной нагрузки, AH (protocol 51) — только целостность и аутентификацию без шифрования; AH плохо проходит NAT и в современных схемах используется редко. Транспортный режим защищает payload между хостами, туннельный — инкапсулирует весь IP-пакет и обычно применяется между шлюзами сайтов.',
                },
                {
                  type: 'p',
                  text: 'PFS (perfect forward secrecy) достигается за счёт DH-обмена при пересоздании CHILD SA: компрометация долговременного ключа не раскрывает прошлый трафик. В production выбирают AES-GCM (AEAD), SHA-256/384 для PRF/целостности, DH-группы 14+ или 19/20, ограничивают lifetime и включают DPD (dead peer detection). NAT-T инкапсулирует ESP в UDP/4500, чтобы пройти NAT; при этом обе стороны должны поддерживать NAT-T и обнаружить NAT. Policy-based IPsec сопоставляет traffic selectors, route-based (VTI) использует маршрут и проще масштабируется для многих подсетей.',
                },
                {
                  type: 'table',
                  caption: 'Компоненты IPsec',
                  head: ['Компонент', 'Роль', 'Что важно'],
                  rows: [
                    ['IKE SA', 'Управляющее соединение', 'Аутентификация, алгоритмы, rekey'],
                    ['CHILD SA', 'Защита трафика', 'ESP, traffic selectors, lifetime'],
                    ['ESP', 'Шифрование/целостность', 'AEAD, sequence numbers, anti-replay'],
                    ['AH', 'Только целостность', 'Не шифрует, плохо с NAT'],
                    ['NAT-T', 'ESP в UDP/4500', 'Нужен при прохождении NAT'],
                    ['DPD', 'Обнаружение мёртвого peer', 'Быстрое переключение при отказе'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Site-to-site IPsec в strongSwan (swanctl.conf)',
                  code: `connections {
  site-b {
    local_addrs = 203.0.113.1
    remote_addrs = 198.51.100.2
    proposals = aes256gcm16-prfsha256-ecp256
    local {
      auth = pubkey
      certs = site-a.pem
      id = site-a.example.net
    }
    remote {
      auth = pubkey
      id = site-b.example.net
    }
    children {
      net-a {
        local_ts = 10.10.0.0/16
        remote_ts = 10.20.0.0/16
        esp_proposals = aes256gcm16-ecp256
        dpd_action = restart
      }
    }
  }
}

swanctl --load-all
swanctl --list-sas
ipsec statusall`,
                },
                {
                  type: 'note',
                  text: 'Traffic selectors должны совпадать с обеих сторон, иначе SA поднимется, но часть подсетей не пойдёт. Если сайты за NAT, проверяйте, что NAT-T включён и UDP/4500 не блокируется. Не отключайте anti-replay и не расширяйте traffic selectors до 0.0.0.0/0 без политики: это создаст риск утечки трафика в туннель и усложнит отладку.',
                },
              ],
            },
            {
              id: 'netadv-l10-s3',
              title: 'WireGuard: ключи, AllowedIPs и keepalive',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'WireGuard — легковесный VPN на UDP с протоколом Noise, Curve25519, ChaCha20-Poly1305 и BLAKE2s. У него нет динамического control plane: peers и публичные ключи задаются статически, а AllowedIPs выполняет роль cryptokey routing. Для исходящего трафика AllowedIPs определяет, какие адреса назначения отправлять peer; для входящего — какие исходные адреса принимать от него. Это одновременно маршрутизация и фильтр: если клиент прислал пакет с source IP вне AllowedIPs, он будет отброшен. WireGuard не требует сертификатов и работает в ядре Linux, что даёт высокую производительность.',
                },
                {
                  type: 'p',
                  text: 'Типовая схема hub-and-spoke: hub имеет публичный endpoint и слушает UDP/51820, spokes инициируют соединение и поддерживают NAT-маппинг через PersistentKeepalive (обычно 25 секунд). Для site-to-site нужно разрешить forwarding на hub и добавить маршруты в обе стороны; для клиентского доступа — либо split tunnel (AllowedIPs только корпоративные сети), либо full tunnel (0.0.0.0/0, ::/0). WireGuard не выполняет DHCP и DNS-настройку сам: адреса задаются в конфиге, DNS можно указать в wg-quick, но в сложных схемах это делает DHCP/DNS или отдельный клиент.',
                },
                {
                  type: 'mermaid',
                  caption: 'WireGuard hub-and-spoke',
                  code: `flowchart LR
  L["Laptop 10.99.0.2"] -->|"UDP 51820"| H["Hub 203.0.113.10"]
  B["Branch 10.20.0.0/16"] -->|"UDP 51820"| H
  H -->|"AllowedIPs"| D["DC 10.30.0.0/16"]
  H -.->|"keepalive 25s"| B`,
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Учебный конфиг WireGuard',
                  code: `# Учебная пара ключей из документации WireGuard.
# В production сгенерируйте свои ключи и храните private key в секрете.
[Interface]
Address = 10.99.0.1/24
ListenPort = 51820
PrivateKey = yAnz5TF+lXXJte14tji3zlMNq+hd2rYUIgJBgB3fBmk=

[Peer]
PublicKey = xTIBA5rboUvnH4htodjb6e697QjLERt1NAB4mZqp8Dg=
AllowedIPs = 10.99.0.2/32, 10.20.0.0/16
Endpoint = 198.51.100.20:51820
PersistentKeepalive = 25

wg-quick up wg0
wg show wg0
ip route get 10.20.0.10
ss -lunp | grep 51820`,
                },
                {
                  type: 'note',
                  text: 'PersistentKeepalive нужен за NAT, но не является заменой нормальной маршрутизации и health-check. На hub включайте ip_forward и проверяйте firewall: UDP/51820, forwarding между wg0 и LAN, MSS/MTU. Если несколько spokes имеют пересекающиеся подсети, hub не сможет их различить по AllowedIPs — нужен NAT или уникальный IP-план. WireGuard не поддерживает multicast и broadcast в туннеле без дополнительных механизмов.',
                },
              ],
            },
            {
              id: 'netadv-l10-s4',
              title: 'Сравнение VPN и эксплуатация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'IPsec — стандарт с богатым набором алгоритмов, сертификатной аутентификацией, NAT-T и поддержкой на сетевом оборудовании; он хорошо подходит для site-to-site и соответствует требованиям, где нужен сертифицированный стек. WireGuard проще, быстрее и удобнее для cloud/mesh-сценариев, но не имеет встроенного IKE, динамического discovery, push-конфигурации и сложных политик; ключи и peer-ы управляются внешней автоматизацией. OpenVPN — TLS-based VPN, гибкий и совместимый, но обычно медленнее из-за userspace и TCP-over-TCP при плохом выборе транспорта. Выбор зависит от требований к аутентификации, производительности, клиентам и эксплуатации.',
                },
                {
                  type: 'p',
                  text: 'В production важны не только протоколы, но и жизненный цикл: генерация и ротация ключей/сертификатов, хранение в secret manager, мониторинг handshake, логирование, HA и failover. WireGuard-ключи статичны: их ротация — это замена peer public key на всех узлах; IKEv2 пересоздаёт SA автоматически, но сертификаты всё равно нужно обновлять. Для HA не полагайтесь на один публичный endpoint: используйте anycast, несколько туннелей с BGP/OSPF, VRRP или маршрутизацию по health-check. Проверяйте MTU на каждом сегменте, иначе VPN будет работать для ping и ломаться на больших ответах.',
                },
                {
                  type: 'table',
                  caption: 'Сравнение VPN-подходов',
                  head: ['Критерий', 'IPsec/IKEv2', 'WireGuard', 'OpenVPN'],
                  rows: [
                    ['Транспорт', 'ESP, UDP 500/4500', 'UDP', 'UDP/TCP'],
                    ['Аутентификация', 'Сертификаты, PSK, EAP', 'Публичные ключи', 'Сертификаты, логин/пароль'],
                    ['Динамическое управление', 'IKE, DPD, rekey', 'Статические peers', 'TLS control channel'],
                    ['Производительность', 'Высокая, часто аппаратная', 'Высокая, ядро Linux', 'Средняя, userspace'],
                    ['Сложность', 'Выше', 'Ниже', 'Средняя'],
                    ['Типичное применение', 'Site-to-site, enterprise', 'Mesh, cloud, remote access', 'Совместимость и гибкость'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Мониторинг и диагностика VPN',
                  code: `wg show
wg show wg0
wg showconf wg0
journalctl -u wg-quick@wg0 -n 50
ip -s link show wg0
ip route show table all

swanctl --list-sas
ipsec statusall
ip xfrm state
ip xfrm policy
ss -lunp | grep -E '500|4500|51820'`,
                },
                {
                  type: 'note',
                  text: 'Не считайте VPN «безопасным по умолчанию»: ключи и сертификаты должны быть защищены, доступ к management — ограничен, а трафик между сайтами — сегментирован. Если VPN-туннель несёт весь корпоративный трафик, он становится критической точкой отказа и объектом DDoS. Проектируйте резервирование и проверяйте, что при отказе трафик не уходит в открытый интернет.',
                },
              ],
            },
            {
              id: 'netadv-l10-s5',
              title: 'Проверка: туннели и VPN',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте технологию с её характеристикой.',
                pairs: [
                  { left: 'GRE', right: 'Инкапсуляция IP protocol 47 без шифрования' },
                  { left: 'IPsec ESP', right: 'Шифрование и аутентификация, IP protocol 50' },
                  { left: 'IKEv2', right: 'Согласование SA, обычно UDP 500/4500' },
                  { left: 'WireGuard', right: 'Noise, Curve25519 и AllowedIPs как cryptokey routing' },
                  { left: 'NAT-T', right: 'Инкапсуляция ESP в UDP/4500 для прохождения NAT' },
                  { left: 'OpenVPN', right: 'TLS control channel, часто userspace-реализация' },
                ],
                explanation:
                  'GRE — протокол 47 без шифрования, ESP — протокол 50 с шифрованием/аутентификацией. IKEv2 согласует SA и использует UDP 500/4500. WireGuard работает на Noise и AllowedIPs. NAT-T переносит ESP в UDP/4500. OpenVPN использует TLS и часто работает в userspace.',
              },
            },
          ],
        },
        {
          id: 'netadv-l11',
          title: 'TLS 1.3, сертификаты и PKI',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l11-s1',
              title: 'TLS 1.3: рукопожатие, AEAD и 0-RTT',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'TLS 1.3 убрал устаревшие алгоритмы и сократил рукопожатие до одного RTT: ClientHello содержит key share, supported versions, cipher suites, SNI и ALPN; сервер отвечает ServerHello, EncryptedExtensions, Certificate, CertificateVerify и Finished; клиент завершает Finished. Аутентификация сервера может быть RSA-PSS или ECDSA, а обмен ключами — только (EC)DHE, поэтому forward secrecy обеспечивается по умолчанию. Шифрование записей использует AEAD: AES-GCM или ChaCha20-Poly1305; связка ключей и sequence numbers защищает от повторного использования nonce.',
                },
                {
                  type: 'p',
                  text: 'TLS 1.2 требует двух RTT и допускает статические RSA-ключи, что лишает forward secrecy. Session resumption (PSK/tickets) в TLS 1.3 может дать 0-RTT, но early data уязвимы к replay: не используйте 0-RTT для неидемпотентных операций (платежи, изменение состояния). mTLS добавляет аутентификацию клиента сертификатом: сервер запрашивает CertificateRequest, клиент присылает сертификат и подтверждает владение ключом. Это основа zero trust для service-to-service, но требует управления клиентскими сертификатами и проверки SAN/identity.',
                },
                {
                  type: 'table',
                  caption: 'TLS 1.2 и TLS 1.3',
                  head: ['Аспект', 'TLS 1.2', 'TLS 1.3'],
                  rows: [
                    ['RTT до handshake', '2 RTT', '1 RTT (0-RTT с PSK)'],
                    ['Обмен ключами', 'ECDHE или RSA', 'Только (EC)DHE'],
                    ['AEAD', 'Опционально, зависит от cipher suite', 'Обязательно: AES-GCM, ChaCha20-Poly1305'],
                    ['Forward secrecy', 'Только с ECDHE', 'Всегда'],
                    ['Renegotiation', 'Есть', 'Удалена'],
                    ['Early data', 'Нет', '0-RTT, с риском replay'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка TLS-сессии и ALPN',
                  code: `openssl s_client -connect api.example.net:443 -servername api.example.net -alpn h2,http/1.1
openssl s_client -connect api.example.net:443 -servername api.example.net -tls1_3 -brief
openssl s_client -connect api.example.net:443 -servername api.example.net -showcerts -verify_return_error
curl -v --http2 https://api.example.net/health`,
                },
                {
                  type: 'note',
                  text: 'SNI — это имя в ClientHello, а не часть сертификата. Если клиент подключается по IP без SNI, сервер может отдать другой сертификат или default vhost. Проверяйте сертификат именно с теми именем и SNI, с которыми ходит приложение. Для health-check изнутри кластера это тоже важно: имя должно совпадать с SAN.',
                },
              ],
            },
            {
              id: 'netadv-l11-s2',
              title: 'X.509, цепочка доверия и проверка сертификата',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сертификат X.509 связывает публичный ключ с subject и расширениями. Для TLS важны: Subject Alternative Name (SAN) с DNS/IP, срок действия, Extended Key Usage (serverAuth/clientAuth), Basic Constraints (CA true/false), Key Usage, Authority Key Identifier и Subject Key Identifier. Браузеры игнорируют Common Name как имя хоста при наличии SAN и требуют SAN всегда. Цепочка доверия: корневой сертификат в trust store → промежуточный → листовой. Сервер должен отдавать промежуточные сертификаты, кроме корня; отсутствие intermediate — частая причина ошибки «unable to verify the first certificate» у клиентов, хотя браузер может добрать его из AIA.',
                },
                {
                  type: 'p',
                  text: 'Проверка включает подпись, срок, hostname, назначение ключа, путь до доверенного корня и статус отзыва. OCSP и CRL не всегда надёжны: OCSP-сервер может быть недоступен, CRL может быть большим, а soft-fail ослабляет проверку. OCSP stapling позволяет серверу приложить свежий ответ OCSP к handshake, снижая задержку и утечку приватности. Short-lived сертификаты (например, 90 дней) и автоматизация ACME уменьшают ценность отзыва. Certificate pinning повышает защиту от подмены CA, но может сломать клиентов при ротации; применяйте только там, где контролируете обновление.',
                },
                {
                  type: 'table',
                  caption: 'Поля и расширения сертификата',
                  head: ['Поле', 'Зачем', 'Типичная ошибка'],
                  rows: [
                    ['SAN', 'Список DNS/IP, которым доверяет сертификат', 'CN заполнен, SAN отсутствует'],
                    ['Validity', 'Срок действия', 'Истёк или ещё не начал действовать'],
                    ['Basic Constraints', 'CA true только для CA', 'Листовой сертификат помечен CA'],
                    ['Key Usage', 'Цифровая подпись, key encipherment', 'Несовместимое использование'],
                    ['EKU', 'serverAuth/clientAuth', 'Клиентский сертификат без clientAuth'],
                    ['AKI/SKI', 'Связь с issuer и ключом', 'Неверная цепочка'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Разбор сертификата и проверка цепочки',
                  code: `openssl x509 -in leaf.pem -noout -subject -issuer -dates
openssl x509 -in leaf.pem -noout -ext subjectAltName -ext keyUsage -ext extendedKeyUsage
openssl x509 -in leaf.pem -noout -text | sed -n '/X509v3 extensions/,/Signature Algorithm/p'
openssl verify -CAfile root.pem -untrusted intermediate.pem leaf.pem
openssl crl2pkcs7 -nocrl -certfile chain.pem | openssl pkcs7 -print_certs -noout`,
                },
                {
                  type: 'note',
                  text: 'Корневой сертификат не должен быть самоподписанным «для удобства» и лежать на том же сервере, что и листовой. Приватный ключ CA — наиболее ценный секрет; храните его в HSM/офлайн-хранилище. Для внутренних сервисов используйте отдельный приватный CA и не добавляйте его корень в публичные trust store браузеров без необходимости.',
                },
              ],
            },
            {
              id: 'netadv-l11-s3',
              title: 'PKI в эксплуатации: иерархия, выдача и ротация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'PKI — это не только сертификаты, но и процессы: инвентаризация, выдача, отзыв, ротация, аудит. Рабочая схема: офлайн-корень → промежуточный CA для каждого окружения/назначения → листовые сертификаты с коротким сроком. Для публичных сервисов — ACME и автоматическое продление; для внутренних — собственный CA или SPIFFE/SPIRE с короткоживущими SVID. Приватные ключи не должны попадать в Git, образы или логи; в Kubernetes используйте Secret с ограниченным RBAC, в облаке — secret manager/HSM. Ротация должна быть автоматической и проверяться в CI, иначе она превращается в ручной риск.',
                },
                {
                  type: 'p',
                  text: 'Для mTLS важна идентичность: SAN или SPIFFE ID должны соответствовать сервису, а политика — проверять не только подпись CA, но и допустимые identity. Сертификат с SAN wildcard *.internal.example.net доверяет любому поддомену; это удобно, но увеличивает blast radius. Отзыв: CRL/OCSP работают не везде, поэтому короткий срок + автоматическая ротация — более надёжная стратегия. Не забудьте про резервные сертификаты и время: если автоматика сломалась, запас на 2–3 недели спасёт, но не превращайте его в постоянный срок в 2 года.',
                },
                {
                  type: 'list',
                  items: [
                    'Разделяйте CA по назначению: public TLS, internal mTLS, VPN, device identity.',
                    'Храните приватные ключи в HSM/secret manager; доступ к CA-ключу — по break-glass.',
                    'Автоматизируйте выпуск и продление, мониторьте срок действия и ошибки ACME.',
                    'Ограничивайте SAN: не выдавайте wildcard без необходимости.',
                    'Проверяйте, что сервер отдаёт промежуточные сертификаты, а клиент доверяет правильному корню.',
                    'Для mTLS применяйте короткоживущие identity и политику по identity, а не только «сертификат валиден».',
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка сроков и автопродления',
                  code: `# Список сертификатов и сроков в каталоге
for f in /etc/ssl/certs/*.pem; do
  printf '%s ' "$f"
  openssl x509 -in "$f" -noout -enddate
done

# Проверить, что сертификат ещё действителен за 30 дней
openssl x509 -in leaf.pem -noout -checkend 2592000
systemctl list-timers --all | grep -Ei 'cert|acme|renew'
journalctl -u certbot.timer -n 20`,
                },
                {
                  type: 'note',
                  text: 'Не отключайте проверку сертификата в клиентах «чтобы работало». Это скрывает проблему и создаёт возможность MITM. Если внутренний CA не доверен клиенту, добавьте корень в trust store через управляемую конфигурацию, а не отключайте verify. Для тестовых окружений используйте отдельный CA и отдельные trust store, чтобы не смешивать среды.',
                },
              ],
            },
            {
              id: 'netadv-l11-s4',
              title: 'Диагностика TLS и сертификатов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Начинайте с точного имени и SNI: проверьте, какой сертификат отдаёт сервер и совпадает ли SAN с именем, которое использует клиент. Затем проверьте срок и цепочку на стороне сервера и клиента: сервер может отдавать промежуточный сертификат, но клиент не доверяет корню; или сервер отдаёт только лист, а клиент не умеет добирать промежуточный. `openssl s_client` с `-showcerts` показывает цепочку, `-verify_return_error` заставляет завершиться ошибкой при проблеме. `-servername` обязателен для SNI, иначе можно проверять не тот виртуальный хост.',
                },
                {
                  type: 'p',
                  text: 'Частые ошибки: истёкший сертификат, неверный системный час, отсутствующий SAN, неверный EKU, самоподписанный корень, ошибка ALPN (сервер не поддерживает h2), несовпадение TLS-версий/алгоритмов, прокси терминирует TLS и пересылает другой сертификат. Проверяйте также, какой сертификат видит клиент за load balancer: промежуточный прокси может отдавать сертификат другого домена. Для внутренних клиентов смотрите trust store контейнера/Java/Python, а не только системный. Для mTLS — запрос клиентского сертификата и его цепочку.',
                },
                {
                  type: 'table',
                  caption: 'Ошибки TLS: причина и проверка',
                  head: ['Ошибка/симптом', 'Вероятная причина', 'Проверка'],
                  rows: [
                    ['certificate has expired', 'Срок действия', 'openssl x509 -dates, системный час'],
                    ['hostname mismatch', 'SAN не совпадает с именем/SNI', 'openssl s_client -servername, -ext SAN'],
                    ['unable to get local issuer', 'Нет intermediate или корня', '-showcerts, trust store клиента'],
                    ['no protocols available', 'Несовпадение TLS-версии/алгоритмов', 'openssl s_client -tls1_3, конфиг сервера'],
                    ['ALPN failure', 'Сервер не поддерживает h2', 'openssl s_client -alpn h2'],
                    ['mTLS handshake failed', 'Клиентский сертификат не запрошен/не принят', 'Серверный лог, openssl s_client -cert/-key'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Полная проверка TLS',
                  code: `openssl s_client -connect api.example.net:443 -servername api.example.net -showcerts -verify_return_error
openssl x509 -in leaf.pem -noout -dates -subject -issuer -ext subjectAltName
openssl verify -CAfile root.pem -untrusted intermediate.pem leaf.pem
openssl s_client -connect api.example.net:443 -servername api.example.net -tls1_3 -brief
openssl s_client -connect api.example.net:443 -servername api.example.net -alpn h2
curl -v --tlsv1.3 https://api.example.net/health
date -u`,
                },
                {
                  type: 'note',
                  text: 'Для публичного сервиса проверяйте TLS снаружи и изнутри. Снаружи видны CDN/балансировщик, изнутри — сертификат backend. Если снаружи всё хорошо, а приложение из кластера получает ошибку, ищите разницу trust store, SNI и имени сервиса. Health-check должен проверять и TLS, и приложение, иначе балансировщик будет считать сервер живым при сломанном сертификате.',
                },
              ],
            },
            {
              id: 'netadv-l11-s5',
              title: 'Проверка: команда диагностики TLS',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите команду openssl s_client для проверки TLS-сертификата api.example.net на 443-м порту: с SNI, выводом всей цепочки и обязательной проверкой сертификата. Разрешите ошибку проверки, если она возникнет.',
                starterCode: 'openssl s_client \\\n  ',
                placeholder: 'openssl s_client ...',
                mustInclude: [
                  { pattern: 'openssl\\s+s_client', message: 'Нужно использовать openssl s_client.' },
                  { pattern: '-connect\\s+[^\\s]+:443', message: 'Укажите -connect api.example.net:443.' },
                  { pattern: '-servername\\s+api\\.example\\.net', message: 'Нужно передать SNI через -servername api.example.net.' },
                  { pattern: '-showcerts', message: 'Добавьте -showcerts, чтобы увидеть цепочку.' },
                  { pattern: '-verify_return_error', message: 'Добавьте -verify_return_error, чтобы ошибка проверки не игнорировалась.' },
                ],
                explanation:
                  'Команда: openssl s_client -connect api.example.net:443 -servername api.example.net -showcerts -verify_return_error. SNI выбирает виртуальный хост, -showcerts показывает цепочку, а -verify_return_error превращает ошибку проверки в ненулевой результат. Для диагностики mTLS добавьте -cert и -key.',
              },
            },
          ],
        },
        {
          id: 'netadv-l12',
          title: 'DNS: резолвинг, записи, отказоустойчивость и Kubernetes',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l12-s1',
              title: 'Как работает резолвинг: stub, рекурсор и авторитативные серверы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Клиент (stub resolver) обращается к рекурсивному резолверу, обычно из DHCP или /etc/resolv.conf. Резолвер, если ответа нет в кэше, идёт к корневым серверам, получает delegation на TLD, затем к авторитативным серверам зоны и возвращает ответ клиенту. Авторитативные серверы не выполняют рекурсию: они отвечают только за свою зону и могут отдать referral. Кэширование на каждом уровне управляется TTL; отрицательные ответы (NXDOMAIN, NODATA) тоже кэшируются по SOA minimum/negative TTL. Чем меньше TTL, тем быстрее изменения, но выше нагрузка на резолверы и авторитативные серверы.',
                },
                {
                  type: 'p',
                  text: 'Рекурсивный резолвер — критическая инфраструктура: он видит все запросы, кэширует ответы и может быть вектором атаки (cache poisoning, amplification). В корпоративной сети обычно несколько внутренних резолверов, а внешние запросы идут через forwarders или напрямую. Split-horizon DNS отдаёт разные ответы внутри и снаружи; это удобно для внутренних имён, но легко создать «расхождение» сертификатов, health-check и документации. DNSSEC добавляет подписи к записям, но требует поддержки на авторитативных серверах и валидации на резолверах; при неверной настройке вы получите SERVFAIL для всего домена.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Пошаговая диагностика DNS',
                  code: `cat /etc/resolv.conf
resolvectl query api.example.net
dig api.example.net A
dig @10.0.0.53 api.example.net A +noall +answer
dig +trace example.net
dig example.net SOA +short
dig example.net NS +short
dig -x 192.0.2.10 +short

# Проверка именно резолвера, а не кэша ОС
dig @10.0.0.53 example.net A +norecurse`,
                },
                {
                  type: 'note',
                  text: 'Если dig с явным сервером работает, а приложение — нет, проверьте resolv.conf, nsswitch.conf, systemd-resolved, DNS-политику контейнера и search-домены. Если не работает и dig @resolver, смотрите маршрут/файрвол на 53/UDP и 53/TCP: при усечении ответа (TC=1) клиент должен повторить запрос по TCP. Блокировка TCP/53 ломает большие ответы DNSSEC и TXT.',
                },
              ],
            },
            {
              id: 'netadv-l12-s2',
              title: 'Записи DNS, зоны и передача зоны',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'A и AAAA указывают IPv4 и IPv6. CNAME — псевдоним, который не может сосуществовать с другими данными на том же имени; на apex зоны его обычно заменяют ALIAS/ANAME или A/AAAA. NS делегирует зону, SOA хранит primary NS, serial, refresh/retry/expire и negative TTL. MX задаёт почтовые серверы с приоритетом, TXT — произвольные данные (SPF, DKIM, DMARC, верификации), SRV — хост и порт сервиса, CAA — список CA, которым разрешено выпускать сертификаты. PTR используется для reverse-зон, но не должен быть обязательным для почты или безопасности.',
                },
                {
                  type: 'p',
                  text: 'Зона — это набор записей с SOA и NS. Изменения применяются у авторитативных серверов; вторичные серверы получают обновления через AXFR/IXFR или NOTIFY. AXFR — полная передача зоны, её нужно ограничивать ACL и TSIG, иначе зона станет доступна всем. IXFR передаёт только изменения, но требует поддержки и корректного serial. Serial в SOA должен увеличиваться при каждом изменении; забытый serial — классическая причина, почему вторичный сервер не обновился. TTL задавайте осознанно: для записей, которые могут мигрировать, 60–300 секунд; для стабильных — больше.',
                },
                {
                  type: 'table',
                  caption: 'Типы DNS-записей',
                  head: ['Тип', 'Значение', 'Особенность'],
                  rows: [
                    ['A', 'IPv4-адрес', 'Может быть несколько записей для round robin'],
                    ['AAAA', 'IPv6-адрес', 'Dual-stack требует и A, и AAAA'],
                    ['CNAME', 'Псевдоним', 'Нельзя на apex и вместе с другими данными'],
                    ['MX', 'Почтовый сервер', 'Приоритет: меньше значение — выше предпочтение'],
                    ['TXT', 'Текст', 'SPF, DKIM, DMARC, верификация'],
                    ['SRV', 'Сервис: хост и порт', 'Приоритет и вес, используется в Kubernetes и SIP'],
                    ['CAA', 'Разрешённые CA', 'Ограничивает выпуск сертификатов'],
                    ['PTR', 'Обратное имя', 'Reverse-зона, не обязателен для TLS'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Работа с записями и зоной',
                  code: `dig api.example.net A +short
dig api.example.net AAAA +short
dig _sip._tcp.example.net SRV
dig example.net MX
dig example.net TXT
dig example.net CAA

# Передача зоны только с доверенного сервера и с TSIG
dig @ns1.example.net example.net AXFR
dig @ns1.example.net example.net SOA +short
dig @ns1.example.net example.net NS +short`,
                },
                {
                  type: 'note',
                  text: 'Round-robin через несколько A-записей не даёт health-check и sticky-сессии. DNS-балансировщик может вернуть недоступный IP, и клиент будет ретраить. Для отказоустойчивости используйте health-check на резолвере/провайдере, низкий TTL и несколько независимых путей. Но не делайте TTL слишком низким без необходимости: это повышает нагрузку и не гарантирует мгновенное обновление из-за кэшей клиентов и промежуточных резолверов.',
                },
              ],
            },
            {
              id: 'netadv-l12-s3',
              title: 'Отказоустойчивость, безопасность и DoT/DoH',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'DNS — распределённая система, но клиент обычно доверяет одному резолверу из resolv.conf. Для отказоустойчивости указывают несколько резолверов, но важно понимать: при недоступности первого клиент может переключиться не мгновенно, а при split-horizon разные резолверы могут дать разные ответы. Anycast позволяет опубликовать один адрес авторитативного сервера из многих точек; BGP-маршрутизация направляет клиента к ближайшему узлу, а при отказе — к другому. Любойcast не заменяет health-check и согласованность зон: если один узел отдаёт устаревшую зону, ответы будут разными.',
                },
                {
                  type: 'p',
                  text: 'DNS-атаки: cache poisoning (подмена ответа), amplification (DNS используется для отражённого DDoS), NXDOMAIN-атаки, туннелирование данных, домены-двойники. Защита: обновлённое ПО, случайные source ports и query IDs, DNSSEC-валидация, ограничение рекурсии для внешних клиентов, rate limiting, RPZ, мониторинг аномалий. DoT/DoH шифруют канал клиент-резолвер, но не защищают от вредоносного резолвера и не отменяют DNSSEC. На внутренней сети DoT/DoH могут конфликтовать с корпоративными резолверами и split-horizon — решите, кто является доверенным резолвером, и закрепите это в конфигурации.',
                },
                {
                  type: 'table',
                  caption: 'Практики DNS',
                  head: ['Практика', 'Что даёт', 'Цена/риск'],
                  rows: [
                    ['Несколько резолверов', 'Устойчивость к отказу', 'Разные кэши и split-horizon'],
                    ['Anycast для авторитативных', 'Близость и DDoS-устойчивость', 'Нужен контроль анонсов и зон'],
                    ['DNSSEC', 'Проверка подлинности записей', 'Сложность, SERVFAIL при ошибках'],
                    ['DoT/DoH', 'Шифрование канала', 'Не заменяет DNSSEC, меняет модель доверия'],
                    ['Ограничение AXFR', 'Защита зоны', 'Нужны ACL/TSIG и процесс'],
                    ['Низкий TTL', 'Быстрая миграция', 'Нагрузка и не мгновенно'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка DNSSEC и resolver-политики',
                  code: `dig +dnssec example.net A
dig example.net DNSKEY
dig example.net DS
dig +cd example.net A
delv @10.0.0.53 example.net A

systemd-resolve --status
resolvectl status
resolvectl statistics
resolvectl dns
ss -lunp | grep ':53'`,
                },
                {
                  type: 'note',
                  text: 'DNSSEC подписывает записи, а не шифрует их. Если вы включили DNSSEC-валидацию на резолвере, проверьте цепочку DS/DNSKEY и время: рассинхронизация часов и истёкшие подписи дают SERVFAIL. Для внутренних зон DNSSEC нужен только если у вас есть процесс подписи и ротации; половинчатая настройка хуже отсутствия DNSSEC. Не отключайте валидацию как «быстрый фикс» без понимания причины.',
                },
              ],
            },
            {
              id: 'netadv-l12-s4',
              title: 'DNS в Kubernetes и диагностика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В Kubernetes поды получают DNS-политику через kubelet. Обычно используется ClusterFirst: запросы к Service идут к CoreDNS, а внешние — через forward. Service FQDN имеет вид service.namespace.svc.cluster.local; короткое имя service может резолвиться через search-домены. По умолчанию ndots в resolv.conf часто равен 5: если в имени меньше 5 точек, резолвер сначала попробует search-домены, и только потом absolute-имя. Для внешних доменов это может добавить лишние запросы и задержку; поэтому в приложениях иногда указывают FQDN с точкой в конце или настраивают ndots/NodeLocal DNSCache. CoreDNS должен иметь надёжный upstream и кэш.',
                },
                {
                  type: 'p',
                  text: 'Диагностика в кластере: проверьте, работает ли Service и есть ли endpoints; резолвится ли короткое имя и FQDN; отвечает ли CoreDNS; нет ли NetworkPolicy, блокирующей UDP/TCP 53; не переполнен ли conntrack; не истёк ли кэш. Если снаружи DNS работает, а в поде нет, смотрите resolv.conf пода, search-домены, NetworkPolicy и CoreDNS. Для отладки создайте временный pod с утилитами (или используйте существующий), выполните dig/nslookup и проверьте `kubectl exec ... -- cat /etc/resolv.conf`. Не оставляйте отладочные pod в production.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка DNS в Kubernetes',
                  code: `kubectl exec -n prod deploy/api -- cat /etc/resolv.conf
kubectl exec -n prod deploy/api -- getent hosts api.default.svc.cluster.local
kubectl exec -n prod deploy/api -- nslookup kubernetes.default.svc.cluster.local
kubectl get svc -n kube-system kube-dns
kubectl get endpoints -n kube-system kube-dns
kubectl logs -n kube-system deploy/coredns --tail=100
kubectl get networkpolicy -A

# Corefile (фрагмент): forward и cache
# .:53 {
#   kubernetes cluster.local in-addr.arpa ip6.arpa { pods insecure; fallthrough in-addr.arpa ip6.arpa }
#   forward . /etc/resolv.conf
#   cache 30
#   loop
#   reload
# }`,
                },
                {
                  type: 'table',
                  caption: 'DNS-симптомы в Kubernetes',
                  head: ['Симптом', 'Вероятная причина', 'Проверка'],
                  rows: [
                    ['Короткое имя не резолвится', 'Неверный namespace/search', 'FQDN, resolv.conf'],
                    ['Внешние имена медленно', 'ndots, search-домены, upstream', 'dig с точкой, CoreDNS latency'],
                    ['SERVFAIL', 'CoreDNS upstream/forward, DNSSEC', 'Логи CoreDNS, dig @kube-dns'],
                    ['Таймаут только в поде', 'NetworkPolicy/CNI, UDP 53', 'NetworkPolicy, tcpdump'],
                    ['Периодические сбои', 'CoreDNS перегрузка, conntrack, кэш', 'Метрики, логи, ndots'],
                  ],
                },
                {
                  type: 'note',
                  text: 'DNS — частая причина «мистических» задержек. Если приложение открывает соединение по имени, а таймаут DNS составляет секунды, это может выглядеть как медленный сервис. Настройте мониторинг CoreDNS, latency резолвинга, ошибки NOERROR/NXDOMAIN/SERVFAIL и не игнорируйте таймауты. Для внешних API используйте FQDN с завершающей точкой или корректный ndots, но проверяйте, что внутренние имена продолжают работать.',
                },
              ],
            },
            {
              id: 'netadv-l12-s5',
              title: 'Проверка: типы DNS-записей',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Сопоставьте назначение с типом DNS-записи.',
                columns: ['A', 'AAAA', 'CNAME', 'MX', 'SRV'],
                rows: [
                  { label: 'IPv4-адрес хоста', correct: ['A'] },
                  { label: 'IPv6-адрес хоста', correct: ['AAAA'] },
                  { label: 'Псевдоним другого имени', correct: ['CNAME'] },
                  { label: 'Почтовый сервер с приоритетом', correct: ['MX'] },
                  { label: 'Хост и порт сервиса с приоритетом и весом', correct: ['SRV'] },
                ],
                explanation:
                  'A и AAAA содержат IPv4 и IPv6. CNAME — псевдоним, но его нельзя ставить на apex и сочетать с другими данными того же имени. MX указывает почтовые серверы с приоритетом. SRV описывает сервис, протокол, хост, порт, приоритет и вес.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'network-engineering-advanced-m4',
      title: 'Безопасность сети: firewalls, сегментация, DDoS и zero trust',
      lessons: [
        {
          id: 'netadv-l13',
          title: 'Firewalls: netfilter, nftables и iptables',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l13-s1',
              title: 'Netfilter: хуки, conntrack и stateful-фильтрация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Netfilter — подсистема ядра Linux, которая вызывает обработчики в пяти хуках: prerouting, input, forward, output, postrouting. Пакет, предназначенный локальному хосту, проходит prerouting → input; транзитный — prerouting → forward → postrouting; исходящий — output → postrouting. Внутри хуков есть приоритеты: raw, conntrack, mangle, dstnat, filter, srcnat. nftables объединяет старые таблицы iptables в один фреймворк и позволяет строить правила более компактно. Firewall без state — это набор ACL; stateful firewall дополнительно отслеживает соединения через conntrack.',
                },
                {
                  type: 'p',
                  text: 'Conntrack хранит состояние соединений: NEW, ESTABLISHED, RELATED, INVALID. Правило, разрешающее established/related, пропускает обратный трафик и связанные соединения (например, FTP data или ICMP error). INVALID — пакеты, не соответствующие известному соединению; их часто отбрасывают, но осторожно: асимметричный трафик и некоторые протоколы могут выглядеть как INVALID. Conntrack имеет ограничения по числу записей и таймаутам; при переполнении новые соединения начинают отбрасываться, даже если правила разрешают. Поэтому мониторьте conntrack count и настраивайте таймауты под профиль трафика.',
                },
                {
                  type: 'mermaid',
                  caption: 'Путь пакета через хуки netfilter',
                  code: `flowchart LR
  IN["Входящий пакет"] --> PRE["prerouting: DNAT"]
  PRE --> ROUTE{"Куда маршрут?"}
  ROUTE -->|"локально"| INPUT["input: фильтр"]
  ROUTE -->|"транзит"| FWD["forward: фильтр"]
  INPUT --> OUT["output: фильтр"]
  FWD --> POST["postrouting: SNAT"]
  OUT --> POST`,
                },
                {
                  type: 'table',
                  caption: 'Хуки и типовые задачи',
                  head: ['Хук', 'Когда', 'Типовые правила'],
                  rows: [
                    ['prerouting', 'До маршрутизации', 'DNAT, ранняя фильтрация, mark'],
                    ['input', 'Пакет для локального хоста', 'Доступ к SSH, DNS, веб-сервису'],
                    ['forward', 'Транзитный пакет', 'Межсетевая политика, NAT-хелперы'],
                    ['output', 'Пакет от локального процесса', 'Egress-политика, логирование'],
                    ['postrouting', 'После маршрутизации', 'SNAT/masquerade, QoS mark'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Политика по умолчанию DROP полезна, но опасна при удалённом управлении: ошибка в правиле SSH может отрезать доступ. Всегда имейте out-of-band консоль, таймер отката (например, через systemd-run) или двухфазное применение. Не применяйте непроверенный ruleset на единственном канале управления.',
                },
              ],
            },
            {
              id: 'netadv-l13-s2',
              title: 'nftables: sets, chains и атомарное применение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В nftables таблица — пространство имён, chain — цепочка правил, set — именованный набор адресов/портов, map — соответствие ключа значению. Base chain привязывается к хуку и приоритету; обычная chain вызывается через jump/goto. Правила обрабатываются сверху вниз, поэтому конкретные разрешения должны идти раньше общего drop. `ct state established,related accept` обычно ставят в начало input/forward, затем loopback, затем разрешённые сервисы, затем drop. `iif lo accept` нужен для локальных соединений, если политика input — drop.',
                },
                {
                  type: 'p',
                  text: 'nftables умеет атомарно загрузить весь ruleset: `nft -f file` заменяет содержимое таблиц, а при ошибке не применяет изменения частично. Перед применением используйте `nft -c -f file` для проверки синтаксиса. Для сохранения правил между перезагрузками используйте `/etc/nftables.conf` и systemd-юнит nftables; не смешивайте ручные `nft add` с управлением через файл без понимания, что файл перезапишет состояние. Для отладки есть `nft list ruleset`, счётчики, `nft monitor trace`; логируйте только то, что действительно нужно, иначе log flood станет отдельной проблемой.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'nftables: input, forward и set администраторов',
                  code: `#!/usr/sbin/nft -f
flush ruleset

table inet filter {
    set admin_nets {
        type ipv4_addr
        flags interval
        elements = { 10.0.0.0/8, 192.168.10.0/24 }
    }
    chain input {
        type filter hook input priority filter; policy drop;
        iif "lo" accept
        ct state established,related accept
        ct state invalid drop
        ip saddr @admin_nets tcp dport 22 accept
        tcp dport { 80, 443 } accept
        icmp type echo-request limit rate 5/second accept
    }
    chain forward {
        type filter hook forward priority filter; policy drop;
        ct state established,related accept
        iif "lan0" oif "wan0" accept
    }
    chain output {
        type filter hook output priority filter; policy accept;
    }
}

nft -c -f /etc/nftables.conf
nft -f /etc/nftables.conf
nft list ruleset`,
                },
                {
                  type: 'note',
                  text: 'Порядок правил — часть политики. Если перед established стоит drop, обратный трафик не пройдёт. Если разрешить весь ICMP до rate limit, лимит не сработает. Если input policy drop, а `iif lo` не разрешён, локальные health-check и межпроцессные подключения могут сломаться. После изменения проверяйте реальные потоки, а не только `nft list ruleset`.',
                },
              ],
            },
            {
              id: 'netadv-l13-s3',
              title: 'iptables, ipset и Kubernetes',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'iptables — старый интерфейс к netfilter с таблицами filter, nat, mangle, raw и цепочками INPUT, FORWARD, OUTPUT, PREROUTING, POSTROUTING. В современных дистрибутивах iptables может быть nft-бэкендом (`iptables-nft`), поэтому правила видны в nftables, но синтаксис остаётся iptables. Для больших наборов адресов используйте ipset: он хранит множества в хеш-таблицах и позволяет одной строкой разрешить/заблокировать тысячи сетей. Без ipset тысячи линейных правил замедляют обработку и усложняют обновление.',
                },
                {
                  type: 'p',
                  text: 'Kubernetes kube-proxy в режиме iptables создаёт цепочки KUBE-SERVICES, KUBE-SVC-*, KUBE-SEP-* и правила DNAT для Service. Эти цепочки не предназначены для ручного редактирования: контроллер пересоздаст их, а ваши изменения могут сломать Service. Для политики подов используйте NetworkPolicy, для хоста — отдельные таблицы/цепочки и аккуратную приоритизацию. В режиме IPVS или eBPF архитектура иная; проверяйте, какой режим реально используется. При отладке `iptables-save` и `nft list ruleset` показывают разные представления, но не путайте их с источником истины.',
                },
                {
                  type: 'table',
                  caption: 'iptables и nftables',
                  head: ['Аспект', 'iptables', 'nftables'],
                  rows: [
                    ['Таблицы/цепочки', 'filter, nat, mangle, raw', 'Таблицы и base chains с хуками'],
                    ['Наборы адресов', 'ipset отдельно', 'Встроенные sets/maps'],
                    ['Атомарность', 'Обычно последовательные команды', 'Атомарная загрузка ruleset'],
                    ['Синтаксис', 'iptables -A/-I/-P', 'nft add rule, policy drop'],
                    ['Kubernetes', 'KUBE-* цепочки в iptables-режиме', 'nft-режим kube-proxy/CNI'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'iptables: базовая защита и ipset',
                  code: `iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -s 10.0.0.0/8 -j ACCEPT
iptables -A INPUT -j DROP

ipset create admins hash:net
ipset add admins 10.0.0.0/8
iptables -A INPUT -p tcp --dport 22 -m set --match-set admins src -j ACCEPT
iptables-save
ipset save
iptables -L -n -v --line-numbers`,
                },
                {
                  type: 'note',
                  text: 'Не редактируйте KUBE-* цепочки вручную и не используйте `iptables -F` на узле Kubernetes: это может удалить правила Service и сломать весь кластер. Для собственных правил создавайте отдельные таблицы/цепочки и подключайте их в согласованном месте. Если вы используете nftables и iptables-nft одновременно, проверяйте, кто и когда перезаписывает ruleset.',
                },
              ],
            },
            {
              id: 'netadv-l13-s4',
              title: 'Проектирование firewall и безопасные изменения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Хороший firewall — это политика, а не набор случайных правил. Сначала определите зоны: интернет, DMZ, пользователи, серверы, management, cloud. Для каждой зоны опишите, какие потоки разрешены (source, destination, protocol, port, направление), и почему. Политика по умолчанию — deny для входящего и для межзонного трафика; исходящий трафик тоже ограничивайте, иначе компрометация хоста превратится в беспрепятственный канал утечки. Управляющий доступ (SSH, IPMI, API) выделите в отдельную зону и разрешите только с bastion/out-of-band.',
                },
                {
                  type: 'p',
                  text: 'Изменения firewall применяйте как код: ревью, тест в lab, `nft -c`, canary, откат. Для удалённого управления используйте commit-confirm/таймер отката, keepalive-сессию и второй канал. Логируйте отброшенные пакеты выборочно, с rate limit, чтобы не переполнить диск и не создать DDoS на syslog. Для аудита храните счётчики и версию ruleset; для инцидента — pcap и conntrack. Не отключайте проверку состояния и не открывайте весь ICMP ради диагностики: разрешите необходимые типы отдельно.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка и откат firewall-изменений',
                  code: `# Проверить синтаксис до применения
nft -c -f /etc/nftables.conf

# Сохранить текущее состояние
nft list ruleset > /root/nftables.backup
conntrack -L > /root/conntrack.backup

# Применить и проверить
nft -f /etc/nftables.conf
nft list ruleset
ss -lntup
conntrack -S

# Тест с другого хоста: только после этого закрывать сессию
# В production используйте systemd-run --on-active=120 ... для отката
systemctl reload nftables`,
                },
                {
                  type: 'list',
                  items: [
                    'Политика deny по умолчанию, но с явным разрешением loopback, established/related и необходимых сервисов.',
                    'Управляющий доступ — только из management-зоны; SSH не должен быть открыт в интернет без необходимости.',
                    'Egress-политика: разрешайте только нужные направления и DNS; логируйте аномалии.',
                    'Проверяйте правила на реальных сценариях: входящий, исходящий, транзитный, NAT, IPv6.',
                    'Храните ruleset в Git и применяйте через CI/CD; ручные изменения должны быть запрещены.',
                    'Имейте out-of-band доступ и план отката до применения изменений.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Firewall не заменяет сегментацию, аутентификацию и обновление ПО. Если сервис уязвим и доступен из интернета, firewall лишь ограничивает поверхность, но не устраняет уязвимость. Для нулевого доверия нужна идентичность, а не только правило «разрешить 443».',
                },
              ],
            },
            {
              id: 'netadv-l13-s5',
              title: 'Проверка: nftables input chain',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Дополните input chain nftables: разрешите loopback, established/related и SSH из set @admin_nets, затем отбросьте invalid; политика по умолчанию — drop.',
                starterCode: `table inet filter {
  set admin_nets { type ipv4_addr; flags interval; elements = { 10.0.0.0/8 } }
  chain input {
    type filter hook input priority filter; policy drop;
    # добавьте правила ниже
  }
}`,
                placeholder: 'Вставьте правила input chain',
                mustInclude: [
                  { pattern: 'iif\\s+"?lo"?\\s+accept', message: 'Разрешите loopback: iif "lo" accept.' },
                  { pattern: 'ct\\s+state\\s+established,related\\s+accept', message: 'Разрешите established/related: ct state established,related accept.' },
                  { pattern: 'ip\\s+saddr\\s+@admin_nets\\s+tcp\\s+dport\\s+22\\s+accept', message: 'Разрешите SSH из set: ip saddr @admin_nets tcp dport 22 accept.' },
                  { pattern: 'ct\\s+state\\s+invalid\\s+drop', message: 'Отбросьте invalid: ct state invalid drop.' },
                  { pattern: 'policy\\s+drop', message: 'Политика chain должна быть drop.' },
                ],
                explanation:
                  'Порядок: loopback, established/related, invalid drop, разрешение SSH из @admin_nets. Политика drop. Такой набор не пропускает новые входящие соединения, кроме явно разрешённых, но сохраняет ответы существующих сессий.',
              },
            },
          ],
        },
        {
          id: 'netadv-l14',
          title: 'Сегментация, ACL и микросегментация',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l14-s1',
              title: 'Границы доверия и зоны безопасности',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сегментация начинается с границ доверия, а не с VLAN. Зона — это совокупность активов с одинаковыми требованиями к доступу и риску. Типичные зоны: интернет, DMZ, пользовательские рабочие станции, серверы приложений, базы данных, management, разработка, cloud. Между зонами должен быть явный контроль: firewall/ACL, а внутри зоны — микросегментация на уровне хоста или сервиса. VLAN и VRF помогают строить зоны, но сами по себе не являются политикой: два хоста в одном VLAN могут быть в разных trust-уровнях, и наоборот.',
                },
                {
                  type: 'p',
                  text: 'Плоская сеть удобна, но даёт атакующему свободу перемещения по east-west. Если рабочая станция скомпрометирована и её сеть имеет доступ к базам данных, firewall периметра уже не помогает. Зонирование должно ограничивать не только north-south, но и east-west. В ЦОД это часто делают через firewall/ACL между сегментами приложений, в Kubernetes — через NetworkPolicy, в сервисной сети — через mTLS и authorization policy. Не пытайтесь решить всё на одном уровне: defense in depth предполагает несколько независимых барьеров.',
                },
                {
                  type: 'table',
                  caption: 'Пример зон и потоков',
                  head: ['Зона', 'Доверие', 'Что разрешено', 'Что запрещено'],
                  rows: [
                    ['Internet', 'Низкое', 'HTTPS к DMZ, ответы established', 'Прямой доступ к БД и management'],
                    ['DMZ', 'Среднее', 'Только необходимые вызовы к app', 'Инициатива в internal LAN'],
                    ['App', 'Среднее', 'Вызовы к БД по порту приложения', 'Прямой доступ в интернет без egress'],
                    ['Database', 'Высокое', 'Только от app и admin-зоны', 'Всё остальное'],
                    ['Management', 'Высокое', 'SSH/API из bastion', 'Пользовательские сети'],
                  ],
                },
                {
                  type: 'note',
                  text: 'VLAN — это L2-домен, VRF — отдельная таблица маршрутизации. Ни то, ни другое не шифрует трафик и не аутентифицирует. Если между зонами есть маршрут, трафик может пойти; политику нужно применять явно. Не считайте, что «разные VLAN» автоматически означают «разные trust-уровни»: ACL и firewall должны быть настроены.',
                },
              ],
            },
            {
              id: 'netadv-l14-s2',
              title: 'ACL: порядок, направление и минимальные разрешения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'ACL — упорядоченный список permit/deny. Packet классифицируется по первому совпадению; в конце обычно неявный deny. Поэтому конкретные разрешения должны быть выше общих. ACL может быть stateless (решение по каждому пакету) или stateful (firewall отслеживает соединение). Для stateless ACL нужно явно разрешать обратный трафик, иначе ответы не пройдут. Направление ACL задаётся относительно интерфейса: inbound/in и outbound/out; ошибка в направлении — частая причина «правило есть, но не работает».',
                },
                {
                  type: 'p',
                  text: 'Проектируйте ACL от матрицы потоков: источник, назначение, протокол, порт, направление, владелец. Разрешайте минимально необходимое, используйте object groups/именованные списки, не дублируйте правила. Management-доступ ограничивайте отдельно; egress-политику — отдельно. Для IPv6 не забывайте про ICMPv6: Neighbor Discovery и Path MTU Discovery обязательны, но это не значит «разрешить весь ICMPv6». Для NAT-сценариев ACL должен применяться к правильному адресу (pre-NAT/post-NAT) и в правильном порядке.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'ACL в стиле Cisco IOS',
                  code: `ip access-list extended WEB-IN
 permit tcp any host 10.20.0.10 eq 443
 permit tcp any host 10.20.0.11 eq 443
 deny ip any any
!
interface GigabitEthernet0/0
 ip access-group WEB-IN in
!
ipv6 access-list WEB-V6-IN
 permit tcp any host 2001:db8:20::10 eq 443
 permit icmp any any nd-na
 permit icmp any any nd-ns
 deny ipv6 any any
!
show access-lists
show ip interface GigabitEthernet0/0
show ipv6 access-list WEB-V6-IN`,
                },
                {
                  type: 'list',
                  items: [
                    'Порядок: сначала конкретные permit, затем необходимые deny, в конце явный/неявный deny.',
                    'Направление: проверяйте, применяется ли ACL на входе или выходе интерфейса.',
                    'Source NAT: ACL до NAT видит внутренние адреса, после NAT — публичные; не перепутайте.',
                    'IPv6: разрешайте ND (ns/na) и Packet Too Big, иначе сломаются соседство и PMTU.',
                    'Логирование: выборочное и с rate limit; логировать каждый drop на высокой нагрузке — путь к переполнению.',
                    'Управление: отдельные ACL для SSH/API и отдельная зона bastion.',
                  ],
                },
                {
                  type: 'note',
                  text: 'ACL на маршрутизаторе не является заменой firewall: у него может не быть состояния, приложения-контекста и полноценного логирования. Для сложных политик используйте firewall, для простых фильтров на границе — ACL. Но и firewall не спасёт, если ACL разрешает всё внутри сегмента.',
                },
              ],
            },
            {
              id: 'netadv-l14-s3',
              title: 'Stateful-политика, асимметрия и микросегментация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Stateful firewall пропускает обратный трафик по таблице соединений, поэтому правило должно видеть оба направления одного потока. Если запрос идёт через firewall A, а ответ возвращается через firewall B или напрямую, состояние не совпадёт и пакет будет сброшен. Причины асимметрии: ECMP на нескольких путях, different-hop routing, NAT, multiple default gateways, policy routing. Решения: симметричная маршрутизация, active-active firewall с синхронизацией состояния, или дизайн, где stateful-узел один для потока. Не отключайте stateful-проверку, чтобы «починить» асимметрию: лучше исправить маршрутизацию.',
                },
                {
                  type: 'p',
                  text: 'Микросегментация сужает зону доверия до отдельного сервиса или пода. Варианты: host firewall (nftables/iptables на каждом хосте), agents с центральной политикой, Kubernetes NetworkPolicy, mTLS + authorization policy в service mesh, микросегментация на коммутаторах (private VLAN, ACL). Важно, чтобы политика была декларативной и версионируемой, а не набором ручных правил на каждом сервере. Начинайте с карты потоков и default deny, затем открывайте необходимые зависимости; иначе вы заблокируете DNS, health-check или обновления.',
                },
                {
                  type: 'table',
                  caption: 'Уровни микросегментации',
                  head: ['Уровень', 'Что видит', 'Плюсы', 'Ограничения'],
                  rows: [
                    ['VLAN/VRF', 'Сеть', 'Просто, знакомая эксплуатация', 'Малая гранулярность'],
                    ['ACL/firewall L3-4', 'IP/порт', 'Контроль между зонами', 'Не видит identity и L7'],
                    ['Host firewall', 'Процесс/порт', 'Гранулярно, defense in depth', 'Много точек управления'],
                    ['Kubernetes NetworkPolicy', 'Pod/namespace', 'Декларативно, нативно для кластера', 'Зависит от CNI, L3-4'],
                    ['mTLS + authorization', 'Identity, L7', 'Контекст сервиса и метода', 'Сложность, нужна PKI/mesh'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка состояния и асимметрии',
                  code: `conntrack -L -s 10.10.0.5
conntrack -S
ip route get 10.20.0.10
ip route get 10.10.0.5 from 10.20.0.10
nft list ruleset
tcpdump -eni any host 10.20.0.10 and port 443 -c 30

# На коммутаторе/маршрутизаторе
# show ip route 10.20.0.10
# show ip cef 10.20.0.10 detail
# show firewall session table`,
                },
                {
                  type: 'note',
                  text: 'Микросегментация без наблюдения опасна: вы можете не знать, какие потоки реально нужны. Начните с audit/monitor режима, соберите зависимости, затем переводите в enforce. Для каждого правила указывайте владельца и срок пересмотра. Исключения должны быть временными и видимыми, а не постоянными «временными» разрешениями.',
                },
              ],
            },
            {
              id: 'netadv-l14-s4',
              title: 'Проверка политики и управление изменениями',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Политику нужно тестировать как код: unit-тесты на правила, проверка матрицы потоков, smoke-тесты из реальных зон, проверка, что запрещённые потоки действительно блокируются. Для ACL полезно автоматически выявлять shadowing (правило, перекрытое более общим выше), дубликаты, неиспользуемые правила и слишком широкие permit any. Метрики: счётчики permit/deny по правилам, количество изменений, время применения, инциденты из-за политики. После изменения проверяйте не только целевой поток, но и соседние, которые могли быть затронуты.',
                },
                {
                  type: 'p',
                  text: 'Изменения должны проходить ревью и иметь план отката. Для сетевых ACL на production используйте canary-сегмент или интерфейс, затем остальные. Храните версию политики рядом с конфигурацией и в Git. Если политика генерируется из IaC, тестируйте сгенерированный результат, а не только исходный шаблон. Для миграции с плоской сети на сегментированную составляйте поэтапный план: инвентаризация, классификация, мониторинг, мягкое ограничение, ужесточение, ревью.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Smoke-проверка доступности из зоны',
                  code: `# Разрешение должно работать
curl -sS --max-time 3 https://10.20.0.10/health
nc -vz -w 3 10.20.0.10 443

# Запрещённые направления должны блокироваться
nc -vz -w 3 10.20.0.10 22
curl -sS --max-time 3 https://10.30.0.20/health

# Проверка, что DNS и health-check живы
dig @10.0.0.53 api.internal A +time=2 +tries=1
ss -lntup
conntrack -S`,
                },
                {
                  type: 'list',
                  items: [
                    'Составьте матрицу «зона → зона → сервис/порт» и сверяйте с ней правила.',
                    'Проверяйте как разрешённые, так и запрещённые потоки; только позитивный тест не доказывает политику.',
                    'Ищите shadowed/duplicate rules и permit any; автоматизируйте проверку в CI.',
                    'Логируйте только выборочно; счётчики и sampled logs лучше полного drop-лога.',
                    'Для каждого правила — владелец, причина, дата пересмотра; исключения временные.',
                    'Перед ужесточением соберите baseline трафика и предупредите владельцев сервисов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Сегментация — это не проект «навсегда». Приложения меняются, появляются новые зависимости. Нужен регулярный пересмотр политики и процесс запроса доступа. Иначе через год вы получите набор исключений, который шире исходной плоской сети.',
                },
              ],
            },
            {
              id: 'netadv-l14-s5',
              title: 'Проверка: результат ACL',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Политика разрешает только TCP/443 из 10.10.0.0/16 к 10.20.0.10; остальное запрещено. Определите результат для каждого потока.',
                columns: ['Разрешено', 'Заблокировано'],
                rows: [
                  { label: 'TCP/443, 10.10.0.5 → 10.20.0.10', correct: ['Разрешено'] },
                  { label: 'TCP/443, 10.10.0.5 → 10.20.0.11', correct: ['Заблокировано'] },
                  { label: 'TCP/22, 10.10.0.5 → 10.20.0.10', correct: ['Заблокировано'] },
                  { label: 'UDP/443, 10.10.0.5 → 10.20.0.10', correct: ['Заблокировано'] },
                  { label: 'TCP/443, 10.30.0.5 → 10.20.0.10', correct: ['Заблокировано'] },
                ],
                explanation:
                  'Разрешён только один кортеж: TCP, порт 443, источник из 10.10.0.0/16, назначение 10.20.0.10. Другие адреса, порты и протоколы не подпадают под разрешение. Возвратный трафик для разрешённого соединения обеспечивается stateful-правилом или отдельным ACL для обратного направления.',
              },
            },
          ],
        },
        {
          id: 'netadv-l15',
          title: 'DDoS: атаки, защита и incident response',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l15-s1',
              title: 'Классификация DDoS-атак',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'DDoS атакует не уязвимость, а доступность: канал, сетевое оборудование, состояние firewall, CPU приложения или квоту API. Volumetric-атаки забивают полосу (UDP flood, DNS/NTP/memcached amplification), protocol-атаки истощают таблицы состояний (SYN flood, ACK flood, fragmented packets), application-атаки имитируют полезные запросы (HTTP flood, slowloris, TLS renegotiation, DNS water torture). Отражённые атаки используют сторонние серверы для усиления трафика; поэтому BCP38 и открытые резолверы — чужая проблема, которая становится вашей.',
                },
                {
                  type: 'p',
                  text: 'Метрики атаки различаются: Gbps для полосы, Mpps для пакетов, CPS для новых соединений, RPS для HTTP-запросов. Атака может быть асимметричной: маленький запрос вызывает большой ответ (DNS/NTP amplification), поэтому защита должна учитывать не только входящий, но и исходящий трафик. SYN flood истощает таблицу полуоткрытых соединений; SYN cookies помогают, но не при бесконечном числе пакетов. HTTP flood может выглядеть как легитимные запросы с распределённых IP, поэтому WAF и rate limiting по поведению важнее простого блокирования по IP.',
                },
                {
                  type: 'table',
                  caption: 'Типы DDoS и цели',
                  head: ['Тип', 'Пример', 'Что истощает', 'Защита'],
                  rows: [
                    ['Volumetric', 'UDP flood, amplification', 'Полоса, pps', 'Anycast, scrubbing, ACL'],
                    ['Protocol', 'SYN flood, ACK flood', 'Conntrack, таблицы, CPU', 'SYN cookies, rate limit, firewall'],
                    ['Application', 'HTTP flood, slowloris', 'Воркеры, БД, RPS', 'WAF, кэш, лимиты, challenge'],
                    ['DNS', 'Water torture, NXDOMAIN', 'Резолверы, авторитативные серверы', 'Rate limit, RPZ, кэш, anycast'],
                    ['Reflection', 'DNS/NTP/memcached amplification', 'Канал и CPU жертвы', 'BCP38, закрытие открытых сервисов'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не путайте высокую нагрузку с DDoS. Легитимный всплеск после релиза или рекламной кампании может выглядеть похоже. Нужны baseline, знание бизнес-календаря и метрики качества (latency, error rate, conversion), а не только pps. Атака часто комбинирует несколько векторов: сначала отвлекает volumetric-трафиком, затем бьёт по приложению.',
                },
              ],
            },
            {
              id: 'netadv-l15-s2',
              title: 'Защита: BCP38, RTBH, anycast и scrubbing',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Базовая защита начинается с гигиены: BCP38 (ingress filtering) не даёт злоумышленнику отправлять пакеты с поддельным source IP; RPKI и prefix filters защищают BGP; открытые рекурсивные резолверы и NTP-серверы не должны быть доступны интернету. На своей границе ограничивайте rate ICMP/SSH/SYN, включайте SYN cookies, используйте conntrack timeouts и лимиты. Но всё это не поможет, если атака превышает пропускную способность канала — нужен провайдер или scrubbing-центр.',
                },
                {
                  type: 'p',
                  text: 'RTBH (Remotely Triggered Blackhole) — анонс жертвы на blackhole-маршрут: трафик к ней отбрасывается у провайдера. Это быстро и просто, но убивает и легитимный трафик к этому адресу; используйте для критической атаки, когда доступность уже потеряна, и для адресов, которые можно временно вывести. Flowspec позволяет передавать правила фильтрации (match source/destination/port/protocol) и блокировать только атакующий поток. Anycast распределяет трафик по многим площадкам и поглощает volumetric-атаку; scrubbing-центр перенаправляет трафик через очистку и возвращает чистый трафик. WAF/CDN защищают L7, но не заменяют защиту L3/L4.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'RTBH: анонс blackhole для конкретного адреса',
                  code: `! Пример: community 65010:666 должно совпадать с политикой провайдера
ip route 203.0.113.66 255.255.255.255 Null0 tag 666
!
route-map BLACKHOLE-OUT permit 10
 match tag 666
 set community 65010:666
!
router bgp 65000
 neighbor 198.51.100.1 route-map BLACKHOLE-OUT out
!
show ip route 203.0.113.66
show bgp ipv4 unicast 203.0.113.66/32
show ip bgp neighbors 198.51.100.1 advertised-routes`,
                },
                {
                  type: 'list',
                  items: [
                    'BCP38/ingress filtering на своей границе и у провайдера.',
                    'RPKI ROV и prefix filters для BGP; ограничьте maximum-prefix.',
                    'Закройте открытые DNS-резолверы, NTP, memcached и другие усилители.',
                    'SYN cookies, conntrack limits, rate limit на новые соединения.',
                    'Anycast и несколько площадок/провайдеров для распределения трафика.',
                    'RTBH/Flowspec для быстрого реагирования; scrubbing для очистки.',
                    'WAF/CDN/rate limiting для L7; challenge для ботов.',
                    'План коммуникации и контакты провайдера до инцидента.',
                  ],
                },
                {
                  type: 'note',
                  text: 'RTBH — необратимое действие для адреса. Если жертва — shared VIP или DNS-сервер, вы можете уронить сервисы, которые к нему привязаны. Заранее определите, какие адреса можно blackhole, кто имеет право нажать кнопку и как снять анонс. Flowspec требует поддержки на всех участках пути; не все провайдеры его принимают.',
                },
              ],
            },
            {
              id: 'netadv-l15-s3',
              title: 'Архитектура защиты и capacity planning',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Защита от DDoS — это архитектура, а не один продукт. Edge-слой (anycast, CDN, DDoS-провайдер) принимает и распределяет трафик; scrubbing очищает; origin прячется за edge и не публикует свой IP. Внутри — load balancer, WAF, rate limiting, очередь, circuit breaker и graceful degradation. Если origin доступен напрямую, атакующий обойдёт защиту: ограничьте ingress ACL только адресами edge, используйте authenticated origin pull или mTLS. Для DNS используйте несколько авторитативных провайдеров и anycast; для API — квоты, аутентификацию и разделение по tenant.',
                },
                {
                  type: 'p',
                  text: 'Capacity planning: знайте, сколько Gbps/Mpps/RPS выдерживают канал, firewall, балансировщик и приложение. Учитывайте, что состояние (conntrack) может закончиться раньше полосы; TLS handshake дороже, чем статический ответ; WAF добавляет задержку. Для критичных сервисов нужны деградация (отключить необязательные функции), статическая страница, очередь и backpressure. Не делайте бесконечные retry: они превращают частичную перегрузку в полную. Тестируйте защиту под нагрузкой и проверяйте, что мониторинг видит атаку до пользователей.',
                },
                {
                  type: 'table',
                  caption: 'Слои защиты',
                  head: ['Слой', 'Функция', 'Риск при отсутствии'],
                  rows: [
                    ['Anycast/CDN', 'Распределение и поглощение', 'Перегрузка одного канала/точки'],
                    ['DDoS scrubbing', 'Очистка L3/L4', 'Полоса забита до firewall'],
                    ['Firewall/ACL', 'Фильтрация и rate limit', 'Мусор доходит до приложения'],
                    ['Load balancer/WAF', 'L7-контроль, challenge', 'HTTP flood и бот-атаки'],
                    ['App quotas/cache', 'Защита ресурсов', 'CPU/БД исчерпаны'],
                    ['Observability', 'Раннее обнаружение', 'Поздняя реакция и паника'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Если вы используете облачный LB, узнайте, как он масштабируется, какие лимиты на соединения и что происходит при атаке. «Managed» не значит «безлимитный»: может быть троттлинг, счёт за трафик или необходимость включить защиту отдельно. Проверьте контракт и runbook провайдера заранее.',
                },
              ],
            },
            {
              id: 'netadv-l15-s4',
              title: 'Incident response при DDoS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'При атаке важна скорость и ясность ролей. Сначала зафиксируйте impact: какие сервисы, регионы, пользователи затронуты; когда началось; что изменилось. Затем соберите телеметрию: pps/Gbps по интерфейсам, SYN rate, conntrack, error rate, latency, логи WAF/LB, flow-данные. Не начинайте с отключения всего firewall: это может ухудшить ситуацию. Определите вектор и цель, проверьте, не является ли это легитимным всплеском, и активируйте заранее согласованный playbook: scrubbing, RTBH/Flowspec, rate limit, WAF challenge, деградация.',
                },
                {
                  type: 'p',
                  text: 'Коммуникации — часть incident response: статусная страница, поддержка, владельцы сервисов, провайдер. Сохраняйте доказательства: pcap (с учётом приватности), flow-логи, конфигурации, timeline. После стабилизации — postmortem без поиска виноватых: что сработало, что нет, какие пороги, какие контакты, сколько времени заняло решение. Регулярно проводите учения и проверяйте, что контакты провайдера и доступ к панели защиты работают. Атака может повториться; защита должна быть автоматизирована и задокументирована.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Что снять в первые минуты',
                  code: `date -u
ip -s link show
ss -s
ss -lntup | head -30
conntrack -S
conntrack -C
nft list ruleset | head -80

# Метрики и логи (примеры команд)
journalctl -u nginx -n 200 --no-pager
tail -n 100 /var/log/nginx/access.log

# Если есть доступ к flow-коллектору, сохраните top talkers
# и не перезаписывайте pcap на диске`,
                },
                {
                  type: 'list',
                  items: [
                    'Зафиксируйте время, impact, затронутые сервисы и регионы.',
                    'Проверьте, не релиз/маркетинговая акция ли это; сравните с baseline.',
                    'Определите вектор: полоса, пакеты, соединения, HTTP-запросы, DNS.',
                    'Активируйте защиту по playbook: scrubbing, RTBH/Flowspec, rate limit, WAF.',
                    'Не отключайте мониторинг и не перезаписывайте доказательства.',
                    'Оповестите владельцев, поддержку и провайдера; ведите timeline.',
                    'После стабилизации — postmortem, корректировка порогов и контактов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Атака может быть отвлекающей: пока вы тушите DDoS, злоумышленник может пытаться войти через другой сервис. Проверяйте логи аутентификации, аномалии в admin-доступе и целостность конфигурации. Не публикуйте детали атаки и контакты в открытых каналах.',
                },
              ],
            },
            {
              id: 'netadv-l15-s5',
              title: 'Проверка: меры против DDoS',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры действительно помогают против DDoS?',
                options: [
                  { id: 'a', text: 'SYN cookies помогают при SYN flood, но не защищают от HTTP flood' },
                  { id: 'b', text: 'RTBH отбрасывает трафик к выбранному адресу, включая легитимный' },
                  { id: 'c', text: 'Anycast распределяет трафик по площадкам и снижает нагрузку на одну точку' },
                  { id: 'd', text: 'WAF на L7 полностью поглощает volumetric-атаку L3/L4' },
                  { id: 'e', text: 'BCP38/ingress filtering снижает количество пакетов с поддельным source IP' },
                ],
                correct: ['a', 'b', 'c', 'e'],
                explanation:
                  'SYN cookies защищают от истощения полуоткрытых соединений, но не от HTTP-флуда. RTBH — грубое, но быстрое средство, убивающее весь трафик к адресу. Anycast распределяет нагрузку. WAF не поглощает L3/L4-атаку. BCP38 снижает спуфинг на источнике.',
              },
            },
          ],
        },
        {
          id: 'netadv-l16',
          title: 'Zero Trust: identity, ZTNA и SASE',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l16-s1',
              title: 'Принципы zero trust и PDP/PEP',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Zero trust не означает «никому не доверять» буквально. Это отказ от неявного доверия на основании сетевого расположения: нахождение во внутренней сети больше не даёт доступа. Каждый запрос должен быть явно аутентифицирован и авторизован с учётом identity пользователя или workload, состояния устройства, контекста (время, география, риск) и минимально необходимых прав. Принципы: verify explicitly, least privilege, assume breach. Модель NIST SP 800-207 описывает Policy Decision Point (PDP), который принимает решение, и Policy Enforcement Point (PEP), который применяет его к потоку.',
                },
                {
                  type: 'p',
                  text: 'Для пользователей identity обычно приходит из OIDC/SAML IdP и MFA; для workload — из mTLS-сертификата, SPIFFE ID, cloud IAM или service account. PEP может быть reverse proxy, API gateway, service mesh sidecar, host agent, firewall или ZTNA-клиент. Важно, чтобы решение было основано на проверяемой identity, а не на IP-адресе или имени хоста, которые можно подделать. Контекст должен быть актуальным: устройство может быть заражено, токен украден, а пользователь — уволен; политика должна пересматриваться при изменении риска, а не только при логине.',
                },
                {
                  type: 'mermaid',
                  caption: 'Zero trust: PDP принимает решение, PEP применяет',
                  code: `flowchart LR
  U["Пользователь или workload"] --> PEP["PEP: proxy, gateway, agent"]
  PEP --> PDP["PDP: policy engine"]
  PDP --> ID["Identity, device, context"]
  PDP -->|"allow / deny"| PEP
  PEP --> APP["Ресурс"]`,
                },
                {
                  type: 'list',
                  items: [
                    'Verify explicitly: аутентификация и авторизация каждого запроса, а не только подключения к сети.',
                    'Least privilege: доступ к конкретному сервису/методу/данным, а не ко всей подсети.',
                    'Assume breach: сегментация, шифрование, аудит, короткоживущие credentials.',
                    'Непрерывная оценка: posture устройства, риск-сигналы, пересмотр прав.',
                    'Политика как код и централизованное управление, но с распределённым enforcement.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Zero trust — это архитектура и процесс, а не продукт. Покупка ZTNA-шлюза не сделает сеть zero trust, если у вас общие пароли, плоская сеть и постоянные привилегии. Начинайте с инвентаризации identity и потоков, затем постепенно переносите приложения за identity-aware proxy и убирайте сетевой implicit trust.',
                },
              ],
            },
            {
              id: 'netadv-l16-s2',
              title: 'Identity для workload: mTLS, SPIFFE и mesh authorization',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Для сервисов identity должна быть криптографической и проверяемой. mTLS аутентифицирует обе стороны сертификатами; SPIFFE задаёт формат identity (spiffe://trust-domain/path), а SPIRE/другой control plane выдаёт короткоживущие SVID и управляет ротацией. Это лучше, чем общий API-key или доверие по IP: сертификат привязан к workload и автоматически обновляется. В Kubernetes identity может быть ServiceAccount, но сам по себе он не аутентифицирует сетевой поток; для этого нужен mTLS/mesh или проверка JWT на входе.',
                },
                {
                  type: 'p',
                  text: 'Service mesh (Istio, Linkerd) предоставляет sidecar/ambient data plane, mTLS между сервисами, телеметрию и authorization policy по identity, method, path, headers. Это не заменяет NetworkPolicy: сетевая политика ограничивает L3/L4, mesh — L7 и identity. Если sidecar не установлен или трафик идёт мимо, mTLS не применяется. Включайте strict mTLS после проверки, что все сервисы совместимы; исключения (например, health-check от kubelet) должны быть узкими и задокументированными. Authorization policy должна быть default-deny с явными allow для нужных вызовов.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Istio AuthorizationPolicy: разрешить только GET /v1/* от web',
                  code: `apiVersion: security.istio.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: allow-api-from-web
  namespace: prod
spec:
  selector:
    matchLabels:
      app: api
  action: ALLOW
  rules:
    - from:
        - source:
            principals:
              - cluster.local/ns/prod/sa/web
      to:
        - operation:
            methods: ["GET"]
            paths: ["/v1/*"]
---
# Проверка
kubectl get authorizationpolicy -n prod
kubectl describe authorizationpolicy allow-api-from-web -n prod
kubectl logs -n prod deploy/istiod | tail -50`,
                },
                {
                  type: 'note',
                  text: 'Authorization policy по principals работает только если mTLS действительно установлен и identity проверена. Если разрешить plaintext или обойти sidecar, policy не защитит. Не используйте `principals: ["*"]` и `paths: ["/*"]` как временное решение: такие исключения быстро становятся постоянными. Для egress используйте отдельный egress gateway и allowlist доменов, если требуется контроль исходящих вызовов.',
                },
              ],
            },
            {
              id: 'netadv-l16-s3',
              title: 'ZTNA, VPN и SASE/SSE',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'VPN даёт доступ к сети: после подключения пользователь обычно видит маршруты и может обращаться к внутренним IP. ZTNA (Zero Trust Network Access) даёт доступ к конкретному приложению через identity-aware proxy после проверки identity и posture устройства; пользователь не получает сетевой маршрут и не видит остальную сеть. Это снижает blast radius при украденном токене/устройстве и упрощает доступ подрядчиков. VPN остаётся полезен для администраторов, сетевой диагностики и сценариев, где нужен полноценный L3-доступ; ZTNA — для приложений и удалённых сотрудников.',
                },
                {
                  type: 'p',
                  text: 'SASE (Secure Access Service Edge) объединяет сетевые и security-функции в облачном сервисе: SWG (secure web gateway), CASB, ZTNA, FWaaS, DNS security. SSE — security service edge, фокус на security-функциях без SD-WAN. Для филиалов и удалённых пользователей это может быть удобнее, чем backhaul всего трафика в центральный ЦОД. Но появляются вопросы доверия к провайдеру, задержки, локальные требования к данным, отказоустойчивость и интеграция с IdP. Оценивайте, какие функции реально нужны, и не превращайте SASE в «чёрный ящик» без наблюдаемости.',
                },
                {
                  type: 'table',
                  caption: 'VPN, ZTNA и SASE',
                  head: ['Критерий', 'VPN', 'ZTNA', 'SASE/SSE'],
                  rows: [
                    ['Объект доступа', 'Сеть/L3', 'Приложение', 'Набор сетевых и security-сервисов'],
                    ['Проверка identity', 'Обычно при подключении', 'На каждый запрос/сессию', 'Зависит от компонента'],
                    ['Видимость сети', 'Широкая', 'Минимальная', 'Зависит от политики'],
                    ['Подрядчики/BYOD', 'Сложнее', 'Удобнее', 'Удобно при интеграции с IdP'],
                    ['Основной риск', 'Широкий доступ при компрометации', 'Зависимость от proxy/IdP', 'Доверие провайдеру, сложность'],
                  ],
                },
                {
                  type: 'note',
                  text: 'ZTNA не отменяет сегментацию внутри ЦОД и не защищает от атаки на само приложение. Если приложение уязвимо, identity-aware proxy не спасёт. ZTNA также требует надёжного IdP и MFA; если IdP скомпрометирован, злоумышленник может получить доступ. Проектируйте break-glass и мониторинг аномалий входа.',
                },
              ],
            },
            {
              id: 'netadv-l16-s4',
              title: 'Внедрение zero trust и эксплуатация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Внедрение zero trust — поэтапное. Сначала инвентаризация: какие приложения, identity, устройства, потоки, кто имеет доступ. Затем классификация: какие сервисы критичны, какие данные чувствительны, какие пользователи/подрядчики. Далее пилот на одном приложении: IdP + MFA, ZTNA/proxy, mTLS для сервисов, default-deny NetworkPolicy, аудит. После пилота — масштабирование и постепенное удаление сетевого implicit trust. Не начинайте с тотального запрета: это сломает бизнес и вызовет сопротивление; используйте мониторинг и поэтапное ужесточение.',
                },
                {
                  type: 'p',
                  text: 'Эксплуатация: политика должна иметь владельца, срок пересмотра и процесс исключений; логи доступа и отказов — быть доступными для расследования; метрики — показывать, сколько запросов разрешено/запрещено, какие identity и устройства; break-glass-доступ — существовать и тестироваться. Не забывайте про UX: если доступ медленный или ломается, пользователи начнут обходить контроль. Для подрядчиков используйте отдельные identity и ограниченные приложения. Регулярно проводите review прав и тестируйте сценарии отказа IdP/ZTNA.',
                },
                {
                  type: 'list',
                  items: [
                    'Инвентаризируйте identity, устройства, приложения и потоки; назначьте владельцев.',
                    'Начните с одного критичного приложения и измеримого сценария доступа.',
                    'Включите MFA и условный доступ в IdP; не полагайтесь только на пароль.',
                    'Для сервисов внедряйте mTLS/SPIFFE и default-deny authorization.',
                    'Логируйте решения PDP/PEP, но не храните лишние персональные данные.',
                    'Имейте break-glass и план на случай отказа IdP, proxy или mesh control plane.',
                    'Пересматривайте исключения и права; удаляйте то, что больше не нужно.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Zero trust не бесплатен: это задержка на проверку, стоимость identity/mesh, сложность эксплуатации и риск отказа control plane. Оценивайте выгоду по снижению blast radius и соответствию требованиям. Для маленькой сети простая сегментация + MFA + принцип минимальных привилегий может дать больше, чем тяжёлая zero-trust-платформа без процессов.',
                },
              ],
            },
            {
              id: 'netadv-l16-s5',
              title: 'Проверка: PDP и PEP',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски о компонентах zero trust.',
                text: 'В модели zero trust ____ принимает решение о доступе на основе identity, устройства и контекста, а ____ применяет это решение к потоку.',
                blanks: [
                  { accepted: ['PDP', 'policy decision point', 'policy decision point (pdp)'], hint: 'Policy Decision Point' },
                  { accepted: ['PEP', 'policy enforcement point', 'policy enforcement point (pep)'], hint: 'Policy Enforcement Point' },
                ],
                explanation:
                  'PDP (Policy Decision Point) оценивает политику и контекст и возвращает решение allow/deny. PEP (Policy Enforcement Point) — прокси, шлюз, агент или firewall — применяет это решение к конкретному запросу или соединению. В распределённой архитектуре PDP может быть центральным, а PEP — на каждом узле.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'network-engineering-advanced-m5',
      title: 'Доставка трафика: балансировка, mesh, Kubernetes, cloud и SDN',
      lessons: [
        {
          id: 'netadv-l17',
          title: 'Балансировка L4/L7, прокси и таймауты',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l17-s1',
              title: 'Алгоритмы балансировки и health checks',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Балансировщик выбирает backend для нового соединения (L4) или запроса (L7). Round robin равномерно распределяет запросы, weighted — с учётом веса, least connections — по числу активных соединений, least response time/EWMA — по задержке, consistent hash — по ключу (URL, user ID, tenant), source IP hash — по адресу клиента. Выбор алгоритма зависит от стоимости запроса, длительности соединений и требований к affinity. Round robin на разных по мощности серверах даст перекос; leastconn может направлять больше запросов на быстрый backend, но при длинных соединениях (gRPC/WebSocket) он видит соединения, а не отдельные RPC.',
                },
                {
                  type: 'p',
                  text: 'Health check должен отражать готовность обслуживать трафик, а не просто «процесс жив». Liveness отвечает на вопрос «нужно ли перезапустить», readiness — «можно ли отправлять трафик». Балансировщик использует readiness: HTTP 200 на /readyz, проверку БД/кэша по возможности, но без тяжёлых операций. Active health check периодически опрашивает backend, passive — исключает по ошибкам/таймаутам. Нужны rise/fall-пороги, slow start после восстановления, outlier ejection и контроль, чтобы проверка не создавала нагрузку. Если health check проверяет только TCP-порт, приложение может принимать соединения, но отвечать ошибками.',
                },
                {
                  type: 'table',
                  caption: 'Алгоритмы и когда они уместны',
                  head: ['Алгоритм', 'Плюсы', 'Ограничения'],
                  rows: [
                    ['Round robin', 'Просто и предсказуемо', 'Не учитывает мощность и длительность запросов'],
                    ['Weighted RR', 'Учитывает разную мощность', 'Веса требуют сопровождения'],
                    ['Least connections', 'Хорош при разной длительности соединений', 'Не видит RPC внутри мультиплексированного соединения'],
                    ['Least response time/EWMA', 'Учитывает задержку', 'Может реагировать на шум, нужна стабилизация'],
                    ['Consistent hash', 'Sticky без общего хранилища', 'Перекос при Hot key, перестройка при изменении пула'],
                    ['Source IP hash', 'Простая affinity', 'Плохо за NAT/CGNAT, перекос по клиентам'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Sticky sessions через cookie или IP — компромисс. Если backend упал, сессия с частью состояния может потеряться; если HTTP/2 мультиплексирует запросы одного клиента, IP hash закрепит весь поток на одном backend. По возможности храните состояние вне backend и используйте consistent hash только для кэша/шардирования. Проверяйте, что после деплоя slow start не перегружает новый экземпляр.',
                },
              ],
            },
            {
              id: 'netadv-l17-s2',
              title: 'L4 и L7, DSR, PROXY protocol и TLS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'L4-балансировщик работает с TCP/UDP: он видит IP и порты, не разбирает HTTP и не может маршрутизировать по пути или заголовку. Он быстрее и проще, подходит для TCP-сервисов, DNS, игр, gRPC без L7-инспекции. L7-балансировщик завершает HTTP, видит URL, Host, заголовки, методы, может выполнять маршрутизацию, ретраи, кэширование, WAF, transformation. Цена — больше CPU и памяти, необходимость termination TLS, поддержка HTTP/2 и WebSocket. L4 можно использовать как passive health check/DSR, но тогда backend должен уметь корректно обрабатывать возврат трафика.',
                },
                {
                  type: 'p',
                  text: 'Режимы L4: NAT (LB меняет адреса), proxy (два TCP-соединения), DSR (Direct Server Return — ответ идёт напрямую клиенту, а LB только распределяет входящий трафик). DSR уменьшает нагрузку на LB, но требует, чтобы backend корректно принимал VIP и не нарушал routing; сложнее с NAT и TLS. PROXY protocol передаёт реальный IP клиента от L4 к L7/backend по отдельному заголовку до начала протокола; его нельзя включать, если backend не поддерживает. TLS можно терминировать на LB (L7 видит HTTP, backend получает расшифрованный трафик) или пропускать passthrough (L4 видит только SNI, если умеет; L7 не видит содержимое).',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'HAProxy: health check и TLS-терминация',
                  code: `frontend https
    bind *:443 ssl crt /etc/haproxy/certs/site.pem alpn h2,http/1.1
    mode http
    default_backend app

backend app
    mode http
    balance leastconn
    option httpchk GET /readyz
    http-check expect status 200
    server app1 10.0.1.11:8080 check inter 2s fall 3 rise 2 slowstart 30s
    server app2 10.0.1.12:8080 check inter 2s fall 3 rise 2 slowstart 30s

frontend tcp-dns
    bind *:53
    mode tcp
    default_backend dns

backend dns
    mode tcp
    balance roundrobin
    server dns1 10.0.2.11:53 check
    server dns2 10.0.2.12:53 check`,
                },
                {
                  type: 'note',
                  text: 'TLS passthrough экономит CPU LB, но лишает L7-маршрутизации, WAF-инспекции и возможности менять заголовки. TLS termination даёт контроль, но требует защищённого канала до backend и корректной передачи X-Forwarded-Proto. Не забудьте про SNI: если LB обслуживает много доменов, сертификат и backend должны выбираться по SNI/Host, а не по IP.',
                },
              ],
            },
            {
              id: 'netadv-l17-s3',
              title: 'Таймауты, ретраи, кэш и circuit breaking',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Прокси имеет несколько независимых таймаутов: connect (установка соединения с backend), client/read (ожидание запроса), server/read (ожидание ответа), idle/keepalive (простой). Слишком короткий таймаут рвёт медленные, но легитимные запросы; слишком длинный — накапливает ресурсы и мешает быстрому восстановлению. Ретраи допустимы только для идемпотентных операций и ошибок соединения; ретрай на 5xx/таймаут может усилить перегрузку. Используйте retry budget, backoff с jitter, ограничение числа попыток и не ретрайте на уровне каждого прокси по цепочке (retry amplification).',
                },
                {
                  type: 'p',
                  text: 'Circuit breaker и outlier ejection исключают backend после серии ошибок/таймаутов и возвращают его после пробного периода. Bulkhead ограничивает число одновременных запросов к зависимости, чтобы медленный сервис не занял все воркеры. Кэширование на прокси снижает нагрузку, но требует правильного ключа (URL, Host, Vary, авторизация). Ответы с Set-Cookie, персонализированные данные и ошибки обычно не кэшируют; для приватных данных используйте отдельный слой. Инвалидация кэша должна быть продумана: TTL — компромисс между свежестью и нагрузкой.',
                },
                {
                  type: 'list',
                  items: [
                    'Connect timeout — короткий (1–3 с), server read — по профилю запроса, но не бесконечный.',
                    'Keepalive до backend должен быть больше idle timeout клиента/прокси, иначе гонка закрытия соединений.',
                    'Ретраи — только идемпотентные, с бюджетом и backoff; не ретраить POST без idempotency key.',
                    'Circuit breaker — по доле ошибок и объёму запросов, а не по одному случайному таймауту.',
                    'Кэш-ключ: учитывайте Host, путь, query, язык, авторизацию; не кэшируйте приватное без контроля.',
                    'Логируйте upstream-таймауты, ошибки соединения и статусы раздельно: это разные причины.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проблема «прокси ретраит, а пользователь видит дубли» часто возникает из-за ретраев на нескольких уровнях. Определите один уровень ответственности за ретраи (например, приложение или gateway), а остальные используют идемпотентность и ошибки. Для платежей и заказов используйте idempotency key и серверную дедупликацию.',
                },
              ],
            },
            {
              id: 'netadv-l17-s4',
              title: 'Диагностика балансировщика и прокси',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '502 обычно означает, что прокси получил некорректный ответ или не смог подключиться к backend; 503 — нет доступных backend/перегрузка; 504 — таймаут ожидания ответа. Но коды могут отличаться у разных прокси, поэтому смотрите логи и метрики. Проверьте, видят ли health-check успешный ответ, не исключён ли backend, не исчерпан ли maxconn, не закончились ли файловые дескрипторы/порты, не блокирует ли firewall/NetworkPolicy. Для TLS-ошибок проверяйте SNI, сертификат, trust store и версию протокола. Для WebSocket/gRPC — таймауты idle, поддержку HTTP/2, keepalive и буферизацию.',
                },
                {
                  type: 'p',
                  text: 'Наиболее коварные проблемы: keepalive race (backend закрывает соединение, прокси переиспользует его и получает RST), разные MTU/PMTU, переполнение conntrack, DNS-кэш с устаревшими IP, асимметрия при DSR, health check, который проходит, но приложение возвращает 500. Сравните прямой запрос к backend и через LB, затем посмотрите на timing и TLS. Включите correlation ID и логи на обоих концах. Метрики: request rate, error rate, p50/p95/p99 latency, active connections, queue time, backend health, retries.',
                },
                {
                  type: 'mermaid',
                  caption: 'Путь запроса через L7-балансировщик',
                  code: `flowchart LR
  C["Клиент"] --> LB["LB / reverse proxy"]
  LB -->|"health check"| A["App 1"]
  LB --> B["App 2"]
  A --> DB[("БД")]
  B --> DB
  LB -.->|"метрики и логи"| O["Observability"]`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Что проверить при 502/504',
                  code: `curl -v --max-time 5 https://app.example.net/health
curl -v --max-time 5 --resolve app.example.net:443:10.0.1.11 https://app.example.net/health
ss -s
ss -tanp | grep ':8080' | head
conntrack -S
journalctl -u haproxy -n 100 --no-pager
journalctl -u nginx -n 100 --no-pager

# Проверка backend напрямую
curl -v --max-time 5 http://10.0.1.11:8080/readyz
tcpdump -eni any host 10.0.1.11 and port 8080 -c 30`,
                },
                {
                  type: 'note',
                  text: 'Не увеличивайте все таймауты «на всякий случай». Это маскирует проблему и ухудшает восстановление. Определите, где именно теряется время: connect, TLS, очередь, backend, сеть. Для p99 смотрите распределение, а не только среднее. Если health check исключает все backend, проверьте, не слишком ли агрессивны rise/fall и не блокирует ли health-check NetworkPolicy.',
                },
              ],
            },
            {
              id: 'netadv-l17-s5',
              title: 'Проверка: закон Литтла',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сервис получает 6000 запросов в секунду, среднее время обработки — 80 мс. Сколько запросов в среднем одновременно находится в обработке (по закону Литтла)?',
                correct: 480,
                tolerance: 5,
                placeholder: 'Число запросов',
                explanation:
                  'L = λ × W = 6000 запросов/с × 0,08 с = 480 запросов. Это средняя конкурентность; для оценки пула и очередей используйте p99 и запас, а не только среднее. Если 480 запросов обрабатываются в пуле из N воркеров, каждый воркер должен успевать около 6000/N запросов/с.',
              },
            },
          ],
        },
        {
          id: 'netadv-l18',
          title: 'Kubernetes networking, Ingress/Gateway API и service mesh',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l18-s1',
              title: 'Сетевая модель Kubernetes: Pod, CNI, Service',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Kubernetes требует, чтобы каждый Pod имел свой IP и мог общаться с другими Pod без NAT, а узлы — с Pod. Эту модель реализует CNI-плагин: Calico, Cilium, Flannel, Antrea и другие. В overlay-режиме трафик инкапсулируется (VXLAN/IPsec), в routed-режиме маршруты распространяются через BGP или программируются в ядре. Service — виртуальный адрес (ClusterIP), который DNAT-ится на Pod-ы через kube-proxy (iptables/IPVS/nftables) или eBPF. Service не является процессом; ping по ClusterIP обычно не работает, а балансировка происходит на уровне соединения.',
                },
                {
                  type: 'p',
                  text: 'EndpointSlice содержит актуальные IP/порты готовых Pod-ов; именно из него kube-proxy и CNI строят правила. Если Service не работает, проверьте селектор, готовность Pod-ов, EndpointSlice, DNS и NetworkPolicy. kube-proxy в iptables-режиме создаёт цепочки KUBE-*, в IPVS — virtual server и real server, в nftables — nft-правила; eBPF-решения могут обходить kube-proxy. Знание режима важно: команды диагностики и поведение балансировки различаются. Headless Service (clusterIP: None) не даёт VIP и возвращает IP Pod-ов через DNS; он полезен для StatefulSet и клиентов, которые сами балансируют.',
                },
                {
                  type: 'table',
                  caption: 'Объекты сети Kubernetes',
                  head: ['Объект', 'Роль', 'Что проверять'],
                  rows: [
                    ['Pod', 'IP и сетевое пространство', 'Готовность, IP, CNI, routes'],
                    ['Service ClusterIP', 'Виртуальный VIP', 'Селектор, порты, EndpointSlice'],
                    ['Headless Service', 'DNS с IP Pod-ов', 'Стабильные имена, StatefulSet'],
                    ['Ingress/Gateway', 'L7-вход', 'Контроллер, TLS, маршруты'],
                    ['NetworkPolicy', 'L3/L4-изоляция', 'Селекторы, ingress/egress, CNI'],
                    ['CNI', 'Сетевая связность', 'IPAM, overlay/routes, MTU'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Диагностика Service и Pod-сети',
                  code: `kubectl get pods -o wide -n prod
kubectl get svc -n prod
kubectl get endpointslices -n prod
kubectl describe svc api -n prod
kubectl get networkpolicy -n prod

# Из Pod-а
kubectl exec -n prod deploy/api -- ip addr
kubectl exec -n prod deploy/api -- ip route
kubectl exec -n prod deploy/api -- cat /etc/resolv.conf
kubectl exec -n prod deploy/api -- getent hosts api.default.svc.cluster.local

# kube-proxy
kubectl -n kube-system get pods -l k8s-app=kube-proxy
kubectl -n kube-system logs -l k8s-app=kube-proxy --tail=100`,
                },
                {
                  type: 'note',
                  text: 'Service ClusterIP не пингуется, потому что это виртуальный адрес, а не интерфейс. Проверяйте доступность TCP-подключением или HTTP-запросом. Если Pod-ы видят друг друга по IP, но Service не работает, проблема в kube-proxy/Endpoints/DNS, а не в CNI. Если не работает DNS, проверьте CoreDNS и NetworkPolicy egress на UDP/53.',
                },
              ],
            },
            {
              id: 'netadv-l18-s2',
              title: 'Ingress и Gateway API: север-юг трафика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ingress — L7-ресурс для HTTP/HTTPS-маршрутизации с хоста/пути на Service. Сам Ingress не работает без контроллера: nginx-ingress, Envoy Gateway, Traefik, HAProxy, облачный LB. Контроллер читает Ingress, настраивает data plane и часто создаёт Service типа LoadBalancer. Ingress API ограничен: сложные условия, заголовки, gRPC, разные владельцы и TLS-политики не всегда выражаются. Gateway API — более выразительная и ролевая модель: GatewayClass (реализация), Gateway (точка входа), HTTPRoute/GRPCRoute/TLSRoute (маршруты), ReferenceGrant (разрешение ссылок между namespace).',
                },
                {
                  type: 'p',
                  text: 'Gateway API разделяет инфраструктуру и приложение: платформенная команда управляет Gateway и TLS, команда приложения — маршрутами. Это снижает риск, что приложение изменит общий вход. TLS можно терминировать на Gateway или проксировать до backend; для passthrough используют TLSRoute. Важно, чтобы контроллер поддерживал нужные ресурсы и версию API, а health-check/маршруты были согласованы. Не публикуйте admin-интерфейсы через тот же вход, что и публичный API, без аутентификации и политики.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'HTTPRoute: /v1 на сервис api',
                  code: `apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
  namespace: prod
spec:
  parentRefs:
    - name: public-gw
  hostnames:
    - api.example.net
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /v1
      backendRefs:
        - name: api
          port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public-gw
  namespace: prod
spec:
  gatewayClassName: example
  listeners:
    - name: https
      port: 443
      protocol: HTTPS
      tls:
        mode: Terminate
        certificateRefs:
          - name: api-tls
      allowedRoutes:
        namespaces:
          from: Same`,
                },
                {
                  type: 'note',
                  text: 'Не путайте Ingress с Service: Ingress — HTTP-маршрутизация, Service — L4-балансировка. Один Ingress может направлять на несколько Service. Для не-HTTP протоколов (TCP/UDP) нужен Service LoadBalancer/NodePort или Gateway API с TCPRoute/UDPRoute, если контроллер поддерживает. TLS-сертификаты храните в Secret с ограниченным RBAC; не кладите private key в ConfigMap или Git.',
                },
              ],
            },
            {
              id: 'netadv-l18-s3',
              title: 'Service mesh: sidecar, ambient и mTLS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Service mesh выносит в data plane функции, которые иначе пришлось бы реализовывать в каждом сервисе: mTLS, identity, телеметрию, ретраи, таймауты, traffic shifting, authorization. В sidecar-модели рядом с каждым Pod-ом работает прокси (Envoy), который перехватывает трафик; в ambient-модели (например, Istio ambient) используется per-node ztunnel для L4 и waypoint для L7, что снижает overhead на Pod. Mesh управляется control plane (istiod, Linkerd control plane), который раздаёт конфигурацию и сертификаты.',
                },
                {
                  type: 'p',
                  text: 'Mesh даёт mTLS между сервисами и identity для authorization, но увеличивает задержку, потребление CPU/памяти и сложность отладки. Sidecar перехватывает трафик через iptables/eBPF; если Pod использует hostNetwork, трафик может пойти мимо mesh. NetworkPolicy и mesh authorization дополняют друг друга: первая ограничивает L3/L4, вторая — identity и L7. Включайте strict mTLS постепенно, проверяя, что все сервисы и health-check совместимы. Egress gateway помогает контролировать исходящие вызовы, но добавляет точку отказа и задержку.',
                },
                {
                  type: 'table',
                  caption: 'Sidecar и ambient',
                  head: ['Аспект', 'Sidecar', 'Ambient'],
                  rows: [
                    ['Data plane', 'Прокси в каждом Pod', 'ztunnel на узле + waypoint для L7'],
                    ['Overhead', 'Больше CPU/памяти на Pod', 'Меньше на Pod, но есть node-компоненты'],
                    ['mTLS', 'Да, sidecar-to-sidecar', 'Да, через ztunnel/waypoint'],
                    ['L7-политики', 'Да', 'Через waypoint'],
                    ['Совместимость', 'Широкая, но требует инъекции', 'Зависит от версии и режима'],
                    ['Отладка', 'Прокси-логи рядом с Pod', 'Нужны логи node/waypoint'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Mesh не заменяет CNI, NetworkPolicy и аутентификацию приложения. Он не защищает трафик, который идёт мимо sidecar/ztunnel, и не делает приложение безопасным. Если control plane недоступен, data plane может продолжать работать с последней конфигурацией, но новые сертификаты и политики не обновятся. Планируйте HA control plane и мониторинг сертификатов.',
                },
              ],
            },
            {
              id: 'netadv-l18-s4',
              title: 'NetworkPolicy и диагностика кластера',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'NetworkPolicy — декларативное правило L3/L4 для Pod-ов. Если Pod не выбран ни одной политикой, он не изолирован (default allow). Если выбран хотя бы одной политикой с policyTypes Ingress, входящий трафик разрешён только тем, что явно разрешено объединением выбранных политик; политики аддитивны, deny-правил нет. Для egress аналогично. Важно: NetworkPolicy должен поддерживаться CNI; некоторые плагины реализуют только часть семантики, а L7-политики требуют Cilium/Calico/ mesh. Default-deny без разрешения DNS сломает резолвинг, а без health-check — readiness.',
                },
                {
                  type: 'p',
                  text: 'Диагностика: проверьте, какие политики выбирают Pod, какие namespace/podSelector и ports; работает ли DNS; не блокирует ли egress к API/БД; видит ли CNI политику. Для проверки используйте временный Pod в том же namespace с теми же labels или `kubectl exec` в существующий. Смотрите логи CNI/политики (Cilium Hubble, Calico logs), метрики dropped packets. Не отключайте политику целиком для диагностики на production: создайте точечное исключение или тестовый namespace. Помните, что NetworkPolicy не шифрует трафик и не аутентифицирует сервис.',
                },
                {
                  type: 'mermaid',
                  caption: 'Путь запроса в Kubernetes',
                  code: `flowchart LR
  C["Клиент"] --> LB["Cloud LB / NodePort"]
  LB --> ING["Ingress / Gateway"]
  ING --> SVC["Service ClusterIP"]
  SVC --> P1["Pod 1"]
  SVC --> P2["Pod 2"]
  P1 --> DNS["CoreDNS"]
  P2 --> DB[("БД")]`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Default deny и разрешение только нужного ingress',
                  code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: prod
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-from-web
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: web
      ports:
        - protocol: TCP
          port: 8080`,
                },
                {
                  type: 'note',
                  text: 'Default-deny с egress требует явно разрешить DNS (UDP/TCP 53) до CoreDNS, доступ к БД, внешним API и метрикам. Это частая причина «после включения политик сломался весь namespace». Начинайте с audit-режима (если CNI поддерживает), затем переводите в enforce. Исключения для health-check должны быть минимальными.',
                },
              ],
            },
            {
              id: 'netadv-l18-s5',
              title: 'Проверка: семантика NetworkPolicy',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как работает NetworkPolicy в Kubernetes?',
                options: [
                  { id: 'a', text: 'По умолчанию запрещает весь трафик, даже если ни одна политика не создана' },
                  { id: 'b', text: 'Если Pod выбран хотя бы одной политикой, разрешён только трафик, явно разрешённый объединением выбранных политик; без политик Pod не изолирован' },
                  { id: 'c', text: 'Применяется только к исходящему трафику и не влияет на входящий' },
                  { id: 'd', text: 'Работает как deny-правила и перекрывает любые allow-политики' },
                ],
                correct: ['b'],
                explanation:
                  'NetworkPolicy — аддитивная allow-модель. Pod без выбранных политик не изолирован. Как только политика с policyTypes Ingress/Egress выбирает Pod, соответствующий трафик разрешается только явными правилами объединения политик. Deny-правил в API нет; изоляция достигается отсутствием allow. Реализация зависит от CNI.',
              },
            },
          ],
        },
        {
          id: 'netadv-l19',
          title: 'Cloud networking и гибридные подключения',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l19-s1',
              title: 'VPC/VNet: подсети, маршруты, security groups и NACL',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В AWS VPC региональна, подсети привязаны к Availability Zone. Маршрут выбирается по longest prefix match в route table подсети; local route обеспечивает связность внутри VPC, internet gateway даёт вход/выход для публичных подсетей, NAT gateway — исходящий трафик из приватных. Security Group — stateful firewall на уровне ENI: разрешённый исходящий запрос автоматически разрешает ответ. Network ACL — stateless фильтр на уровне подсети: нужно явно разрешать эфемерные порты для ответов. В Azure аналог VPC — VNet с подсетями и NSG; в GCP — VPC-сеть с подсетями и firewall-правилами. Модель различается, но принципы похожи: маршруты, stateful/stateless фильтры, границы и NAT.',
                },
                {
                  type: 'p',
                  text: 'VPC peering соединяет две сети, но не транзитивен: если A соединена с B, а B с C, A и C не увидят друг друга через B. Для hub-and-spoke используют Transit Gateway (AWS), Virtual WAN/Hub (Azure) или Network Connectivity Center (GCP). Route propagation обменивается маршрутами между VPC и on-premises, а BGP — динамически. Планируйте CIDR так, чтобы не было пересечений: peering и многие гибридные подключения не поддерживают overlap. Если пересечение неизбежно, нужен NAT или отдельная промежуточная сеть.',
                },
                {
                  type: 'table',
                  caption: 'Компоненты облачной сети',
                  head: ['Компонент', 'Пример AWS', 'Функция', 'Осторожность'],
                  rows: [
                    ['Виртуальная сеть', 'VPC', 'Изолированная сеть', 'CIDR нельзя расширить после создания'],
                    ['Подсеть', 'Subnet в AZ', 'Сегмент с route table', 'NACL на подсеть, SG на ENI'],
                    ['Маршрутизация', 'Route table', 'Longest prefix match', 'Blackhole и propagated routes'],
                    ['NAT', 'NAT Gateway', 'Исходящий доступ', 'Стоимость, AZ-отказоустойчивость'],
                    ['Пиринг', 'VPC Peering', 'Связь двух VPC', 'Не транзитивен'],
                    ['Hub', 'Transit Gateway', 'Центральная маршрутизация', 'Сложность и стоимость'],
                    ['Приватный доступ', 'PrivateLink', 'Доступ к сервису без интернета', 'Endpoint policy и DNS'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Security Group stateful, NACL stateless — это не взаимозаменяемые фильтры. Если NACL разрешает входящий запрос, но не разрешает исходящие эфемерные порты, ответ не вернётся. В GCP firewall-правила stateful и применяются к экземплярам/сетям; проверяйте модель своего облака. Не открывайте 0.0.0.0/0 на административные порты, даже если это «внутренняя» подсеть.',
                },
              ],
            },
            {
              id: 'netadv-l19-s2',
              title: 'Гибрид: Direct Connect, ExpressRoute, VPN и BGP',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Гибридное подключение соединяет on-premises с облаком. Варианты: site-to-site VPN поверх интернета (быстро, дёшево, зависит от интернета), выделенная линия Direct Connect/ExpressRoute/Interconnect (предсказуемо, дороже, долго строится), SD-WAN и провайдерские сервисы. VPN и выделенные линии могут работать одновременно: VPN — резерв, BGP — выбор пути. Для динамического обмена маршрутами используется BGP: облачная сторона и on-premises обмениваются префиксами, AS_PATH, communities и MED. Проверяйте ASN, private/public AS, MTU, таймеры BGP, аутентификацию и max-prefix.',
                },
                {
                  type: 'p',
                  text: 'Overlapping CIDR — главный враг гибрида. Если офис и VPC используют 10.0.0.0/8, маршруты пересекутся, и трафик может уйти не туда. Решения: перепланировать адресацию, NAT между доменами, отдельные VRF/таблицы, но это усложняет сервисы. Для нескольких VPC и площадок используйте hub-and-spoke, суммаризацию и BGP communities для управления путями. Не публикуйте default route из облака в офис случайно: это может увести весь интернет-трафик через облако. Не анонсируйте частные сети в интернет.',
                },
                {
                  type: 'mermaid',
                  caption: 'Гибридный hub-and-spoke с BGP',
                  code: `flowchart TB
  DC["On-premises"] -->|"DX/ExpressRoute + BGP"| HUB["Transit Gateway / hub"]
  HUB --> V1["VPC A / VNet A"]
  HUB --> V2["VPC B / VNet B"]
  V1 -->|"PrivateLink / endpoint"| S["Shared services"]
  V2 -->|"PrivateLink / endpoint"| S`,
                },
                {
                  type: 'note',
                  text: 'Direct Connect/ExpressRoute не являются «магическим шифрованием»: трафик по выделенной линии может быть приватным, но шифруйте его на уровне приложения/TLS или IPsec, если политика требует. VPN поверх интернета ограничен MTU и пропускной способностью; для больших объёмов используйте выделенный канал. Всегда проверяйте, что BGP-сессия Established и что маршруты реально импортируются/экспортируются, а не просто «линк поднят».',
                },
              ],
            },
            {
              id: 'netadv-l19-s3',
              title: 'Облачные LB, DNS, anycast и стоимость трафика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Облачные L4-балансировщики (AWS NLB, Azure Load Balancer, GCP TCP/UDP LB) работают с IP/портом, L7 (ALB, Application Gateway, HTTP(S) LB) — с HTTP и маршрутами. Они часто anycast-региональны или глобальны, имеют health checks и интеграцию с auto scaling. Cross-zone balancing распределяет трафик между AZ, но может увеличить межзоновый трафик и стоимость; проверяйте настройки и цену. Global load balancer/DNS failover направляет пользователей к ближайшему или здоровому региону, но DNS-кэш и TTL ограничивают скорость переключения. Для активного/активного мультирегиона нужны репликация данных и согласованность.',
                },
                {
                  type: 'p',
                  text: 'PrivateLink/Private Service Connect/Private Endpoint позволяют обращаться к сервису без выхода в интернет, через приватный адрес. Это улучшает безопасность и упрощает egress, но добавляет DNS-настройки, endpoint policy и стоимость. NAT Gateway обычно HA в пределах AZ; при отказе AZ трафик может перейти на другой NAT, но это не бесплатно и не мгновенно. Не выводите весь egress через один NAT, если объём большой: порты, пропускная способность и стоимость могут стать узким местом. Egress в интернет часто платный — учитывайте это в архитектуре и алертах.',
                },
                {
                  type: 'table',
                  caption: 'Сервисы доставки и доступа',
                  head: ['Сервис', 'Уровень', 'Когда', 'Риск'],
                  rows: [
                    ['NLB/TCP LB', 'L4', 'TCP/UDP, статические IP', 'Нет L7-маршрутизации'],
                    ['ALB/HTTP LB', 'L7', 'HTTP, path/host, TLS', 'Стоимость, сложность правил'],
                    ['Global LB/DNS failover', 'DNS/L7', 'Мультирегион', 'TTL и кэш, health check'],
                    ['PrivateLink/Endpoint', 'L3/L4', 'Приватный доступ к сервису', 'DNS, policy, стоимость'],
                    ['NAT Gateway', 'L3', 'Egress из приватных подсетей', 'Порты, стоимость, AZ'],
                    ['CDN', 'L7', 'Статика и кэш', 'Инвалидация, приватность'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Multi-AZ и multi-region — разные уровни. Multi-AZ защищает от отказа зоны, но не от ошибки деплоя или региона. Multi-region требует активного/активного или активного/пассивного дизайна, репликации и плана переключения. Не обещайте RTO/RPO без тестов. DNS failover не мгновенен: TTL, кэши резолверов и клиенты могут держать старый адрес.',
                },
              ],
            },
            {
              id: 'netadv-l19-s4',
              title: 'Наблюдаемость и диагностика облачной сети',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'VPC Flow Logs показывают IP, порты, протокол, пакеты, байты и действие (ACCEPT/REJECT) для потоков. Они не показывают payload и не всегда содержат информацию о NAT/ENI в удобном виде, поэтому важны поля pkt-srcaddr, pkt-dstaddr и интерфейс. Network Reachability Analyzer помогает проверить путь между source и destination с учётом security groups, NACL, route tables; но он не заменяет реальный тест. Для гибрида смотрите BGP-статус, анонсы, route propagation и туннели. На уровне приложения — метрики latency/error rate и логи.',
                },
                {
                  type: 'p',
                  text: 'Типичные проблемы: SG разрешает трафик, но NACL нет; route table не содержит маршрут к peering/TGW; NAT находится в другой AZ и недоступен; private DNS-зона не связана с VPC; MTU на VPN меньше, чем у приложения; asymmetric routing через несколько путей. Проверяйте путь по слоям: DNS → route → SG/NACL → NAT → BGP → приложение. Для IPv6 включите его явно: dual-stack не появляется автоматически, а SG/NACL/route table должны поддерживать IPv6. Если используете IPv6-only, нужны NAT64/DNS64 или dual-stack для совместимости.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'AWS CLI: проверить сеть',
                  code: `aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0123456789abcdef0
aws ec2 describe-security-groups --group-ids sg-0123456789abcdef0
aws ec2 describe-network-acls --filters Name=vpc-id,Values=vpc-0123456789abcdef0
aws ec2 describe-flow-logs
aws ec2 describe-vpc-peering-connections
aws ec2 describe-transit-gateway-attachments

aws ec2 describe-vpn-connections
aws directconnect describe-connections
aws ec2 describe-customer-gateways
aws ec2 describe-vpn-gateways`,
                },
                {
                  type: 'table',
                  caption: 'Облачная диагностика',
                  head: ['Симптом', 'Что проверить', 'Инструмент'],
                  rows: [
                    ['Нет egress из private subnet', 'Route к NAT, NAT в AZ, SG egress', 'Route table, NAT metrics, flow logs'],
                    ['Peering не работает', 'CIDR overlap, route table, SG', 'Reachability Analyzer, routes'],
                    ['Гибрид не поднимается', 'BGP, ASN, таймеры, ACL', 'VPN/DX CLI, BGP logs'],
                    ['DNS не резолвит private zone', 'Association VPC, resolver rules', 'Route 53 Resolver, dig'],
                    ['Большие пакеты теряются', 'MTU VPN, MSS, PMTU', 'ping -M do, tracepath'],
                    ['NACL блокирует ответы', 'Ephemeral ports, stateless', 'NACL rules, flow logs'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Flow logs могут быть объёмными и дорогими. Выбирайте поля и sampling осознанно, храните в централизованном аккаунте/бакете с контролем доступа. Не логируйте payload; для разбора инцидентов может понадобиться pcap на инстансе или VPC Traffic Mirroring, но это тоже чувствительные данные и нагрузка.',
                },
              ],
            },
            {
              id: 'netadv-l19-s5',
              title: 'Проверка: протокол гибридной маршрутизации',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой протокол обычно используется для динамического обмена маршрутами между облачной сетью и on-premises через Direct Connect/ExpressRoute или site-to-site VPN?',
                accepted: ['BGP', 'BGP-4', 'Border Gateway Protocol', 'протокол BGP'],
                placeholder: 'Название протокола',
                hint: 'Это тот же протокол, что управляет маршрутизацией между автономными системами в интернете.',
                explanation:
                  'BGP (Border Gateway Protocol) используется для обмена префиксами между on-premises и облаком, а также между VPC/VNet через hub. Он поддерживает AS_PATH, communities и политики. Для BGP-сессии нужны согласованные ASN, адреса, таймеры, аутентификация и фильтрация префиксов.',
              },
            },
          ],
        },
        {
          id: 'netadv-l20',
          title: 'SDN, NFV и программируемая плоскость данных',
          minutes: 40,
          steps: [
            {
              id: 'netadv-l20-s1',
              title: 'SDN: разделение control и data plane',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Классическая сеть распределяет control plane по устройствам: каждый маршрутизатор/коммутатор сам вычисляет маршруты и программирует свою data plane. SDN выносит логику управления в контроллер (или иерархию контроллеров), который через southbound API программирует forwarding-устройства, а приложения через northbound API задают политику. OpenFlow — один из ранних southbound-протоколов: контроллер устанавливает flow-таблицы с match/action, устройство обрабатывает пакеты по ним. Современные SDN чаще используют NETCONF/YANG, gNMI, BGP EVPN, eBPF/OVS, а не только OpenFlow.',
                },
                {
                  type: 'p',
                  text: 'SDN даёт централизованную видимость, автоматизацию и согласованную политику, но создаёт новые риски: контроллер становится критической точкой, а data plane может продолжать работать по последней установленной конфигурации при его недоступности. Нужны HA контроллера, версионирование политики, каналы управления с изоляцией и мониторинг. SD-WAN — практическое применение SDN к филиалам: централизованная политика, overlay-туннели, выбор пути по качеству, zero-touch provisioning. Но SD-WAN не отменяет необходимости в базовой маршрутизации, безопасности и наблюдаемости.',
                },
                {
                  type: 'table',
                  caption: 'SDN: уровни и интерфейсы',
                  head: ['Уровень', 'Что делает', 'Примеры'],
                  rows: [
                    ['Northbound', 'Приложения и политика', 'REST API, intent, orchestration'],
                    ['Controller', 'Вычисляет и распространяет политику', 'ONOS, OpenDaylight, vendor controllers'],
                    ['Southbound', 'Программирует устройства', 'OpenFlow, NETCONF/YANG, gNMI, OVSDB'],
                    ['Data plane', 'Пересылает пакеты', 'ASIC, OVS, eBPF, P4'],
                    ['Management', 'Конфигурация и мониторинг', 'Ansible, gNMI, telemetry'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Централизация control plane не означает, что сеть становится простой. Распределённые состояния, согласованность, отказ контроллера и совместимость устройств — основные сложности. Не выбирайте SDN только ради «модности»: если задача решается BGP/EVPN и автоматизацией, возможно, это проще и надёжнее. Оценивайте операционную зрелость команды.',
                },
              ],
            },
            {
              id: 'netadv-l20-s2',
              title: 'NFV: VNF, CNF и service function chaining',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'NFV переносит сетевые функции с специализированного оборудования на виртуальные/контейнерные нагрузки: firewall, NAT, VPN, DPI, load balancer, CPE. VNF — виртуальная сетевая функция (часто VM), CNF — cloud-native network function (контейнер). NFVI — инфраструктура (compute, storage, network), MANO — управление и оркестрация жизненным циклом. Service Function Chaining (SFC) направляет трафик через цепочку функций: например, ingress → firewall → DPI → NAT → egress. Это гибко, но добавляет задержку, точки отказа и сложность отладки.',
                },
                {
                  type: 'p',
                  text: 'Производительность NFV зависит от data plane: DPDK обходит ядро и работает с poll-mode драйверами, SR-IOV даёт VM прямой доступ к VF, vhost-user ускоряет взаимодействие с OVS. Но это усложняет эксплуатацию: CPU pinning, hugepages, NUMA, обновления драйверов, ограничения live migration. Контейнерные CNF легче масштабируются и обновляются, но требуют аккуратной работы с сетью (multus, SR-IOV CNI, DPDK). Для большинства enterprise-задач обычные контейнеры/VM с хорошим L4/L7-прокси могут быть проще, чем тяжёлая NFV-платформа.',
                },
                {
                  type: 'table',
                  caption: 'Компоненты NFV',
                  head: ['Компонент', 'Роль', 'Пример'],
                  rows: [
                    ['VNF', 'Виртуальная сетевая функция', 'vFirewall, vRouter, vCPE'],
                    ['CNF', 'Контейнерная сетевая функция', 'Контейнерный firewall/NAT'],
                    ['NFVI', 'Инфраструктура', 'Compute, storage, network, hypervisor'],
                    ['MANO', 'Оркестрация и управление', 'NFVO, VNFM, VIM'],
                    ['SFC', 'Цепочка функций', 'Traffic steering через сервисы'],
                    ['DPDK/SR-IOV', 'Ускорение data plane', 'Poll-mode, VF, hugepages'],
                  ],
                },
                {
                  type: 'note',
                  text: 'NFV не всегда быстрее и дешевле. Виртуализация добавляет overhead, а DPDK/SR-IOV требует выделенных CPU и сложной настройки. Считайте стоимость владения: лицензии, поддержка, обновления, мониторинг и обучение. Для функций с высокой пропускной способностью и низкой задержкой иногда дешевле оставить аппаратное устройство или использовать SmartNIC/DPU.',
                },
              ],
            },
            {
              id: 'netadv-l20-s3',
              title: 'P4, eBPF/XDP и SmartNIC',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'P4 — язык программирования data plane: разработчик описывает parser, match-action таблицы, counters и deparser, а компилятор генерирует код для ASIC/FPGA/software target. P4 позволяет реализовать собственные протоколы, telemetry и политики, но требует глубокой экспертизы и привязки к целевому оборудованию. eBPF — программа в ядре Linux, которая может перехватывать пакеты на XDP (до создания skb), в tc или на сокетах; это основа Cilium, Katran и многих observability-инструментов. eBPF даёт высокую производительность без изменения ядра, но ограничен verifier и требует аккуратной безопасности.',
                },
                {
                  type: 'p',
                  text: 'XDP работает на уровне драйвера до аллокации skb, поэтому подходит для DDoS-фильтрации, балансировки и early drop. tc/eBPF даёт больше возможностей, но дороже. SmartNIC/DPU выносят часть функций на отдельный процессор/ASIC: виртуализацию сети, шифрование, storage, telemetry. Это снижает нагрузку на хост, но добавляет новую ОС/прошивку, обновления и риск lock-in. Выбирайте уровень в зависимости от требований: eBPF для Linux-хостов и Kubernetes, P4 — когда нужна кастомная обработка на скорости линии, SmartNIC — когда хост не должен тратить CPU.',
                },
                {
                  type: 'list',
                  items: [
                    'XDP: ранняя фильтрация/пересылка, DDoS drop, load balancing; работает до skb.',
                    'tc/eBPF: классификация, маркировка, редирект, observability; больше возможностей.',
                    'P4: программируемый data plane, собственные match-action таблицы; привязка к target.',
                    'DPDK: userspace poll-mode, высокая пропускная способность, но выделенные CPU.',
                    'SmartNIC/DPU: вынос функций с хоста, но отдельный стек и обновления.',
                    'Безопасность: подписанные программы, ограничение загрузки, аудит, мониторинг.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Программируемая data plane — мощный инструмент, но не место для бизнес-логики, которая часто меняется. Держите политику на понятном уровне (mesh/CNI/контроллер), а eBPF/P4 используйте для производительности и низкоуровневой обработки. Убедитесь, что есть способ отладки и отката: verifier, логи, метрики, тесты в lab. Ошибка в XDP-программе может уронить сеть узла.',
                },
              ],
            },
            {
              id: 'netadv-l20-s4',
              title: 'Архитектурные решения и миграция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Выбор SDN/NFV/программируемой сети должен начинаться с требований: масштаб, пропускная способность, задержка, мультитенантность, требования безопасности, компетенции команды, бюджет и сроки. Overlay/EVPN — для масштабируемого ЦОД и мультитенантности; SD-WAN — для филиалов и управления путями; eBPF/Cilium — для Kubernetes и L4/L7-политик; P4/SmartNIC — для экстремальной производительности и кастомных функций. Часто правильный ответ — комбинация, а не один продукт. Важно, чтобы каждый слой был наблюдаем и понятен эксплуатации.',
                },
                {
                  type: 'p',
                  text: 'Миграция должна быть поэтапной: пилот, параллельная работа, измерение, откат. Для SDN-контроллера нужны HA и план работы data plane при его отказе; для NFV — capacity и latency; для eBPF — проверка на версии ядра и драйверах. Не допускайте vendor lock-in в политике и автоматизации: используйте открытые модели (YANG/OpenConfig, NetBox/IPAM, Git), но не переусложняйте. Документируйте, кто владеет контроллером, кто обновляет, как восстанавливается конфигурация и как проверяется безопасность.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка Open vSwitch и eBPF-инструментов',
                  code: `ovs-vsctl show
ovs-ofctl -O OpenFlow13 dump-flows br0
ovs-appctl dpif/show
ovs-appctl bond/show

ip -d link show
bpftool prog list
bpftool net show
ethtool -k eth0 | grep -E 'xdp|rx-checksum|tx-checksum'
systemctl status openvswitch-switch`,
                },
                {
                  type: 'note',
                  text: 'Не внедряйте SDN/NFV «на всю сеть» одним проектом. Начните с сегмента, где есть измеримая проблема и команда, способная поддерживать решение. Проверяйте не только функциональность, но и деградацию, отказ контроллера, обновления, резервное копирование конфигурации и совместимость с существующим мониторингом. Сложность, которую нельзя отладить, — это не прогресс.',
                },
              ],
            },
            {
              id: 'netadv-l20-s5',
              title: 'Проверка: SDN, NFV и data plane',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте технологию с её ролью.',
                pairs: [
                  { left: 'OpenFlow', right: 'Southbound-протокол управления flow-таблицами' },
                  { left: 'P4', right: 'Язык программирования data plane' },
                  { left: 'eBPF/XDP', right: 'Программа в ядре Linux для ранней обработки пакетов' },
                  { left: 'DPDK', right: 'Userspace poll-mode для высокой пропускной способности' },
                  { left: 'MANO', right: 'Оркестрация жизненного цикла VNF/CNF' },
                  { left: 'SFC', right: 'Направление трафика через цепочку сетевых функций' },
                ],
                explanation:
                  'OpenFlow — southbound-протокол; P4 — язык data plane; eBPF/XDP работает в Linux-ядре; DPDK — userspace-ускорение; MANO оркестрирует VNF/CNF; SFC строит цепочку сервисных функций.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'network-engineering-advanced-m6',
      title: 'Эксплуатация: автоматизация, observability, packet capture и incident response',
      lessons: [
        {
          id: 'netadv-l21',
          title: 'Автоматизация сети: Ansible, Netmiko, NAPALM и IaC',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l21-s1',
              title: 'Ansible для сетевых устройств',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сетевые устройства отличаются от серверов: у них нет агента, а конфигурация часто меняется через CLI/NETCONF. Ansible работает по SSH с connection-плагином network_cli (ansible.netcommon) или netconf; модули cisco.ios, arista.eos, juniper.junos и другие знают синтаксис и идемпотентность. Инвентарь задаёт hosts, ansible_network_os и параметры подключения; секреты храните в vault/secret manager, а не в inventory. Начинайте с read-only задач (сбор facts, show-команды), затем переходите к изменениям.',
                },
                {
                  type: 'p',
                  text: 'Идемпотентность означает, что повторный запуск не меняет устройство, если оно уже в нужном состоянии. Декларативные модули (ios_interfaces, ios_l3_interfaces, ios_ntp_global) сравнивают intended и running config; ios_config с lines и match — более гибкий, но легче создать дрейф. Используйте check mode и diff, чтобы увидеть изменения до применения. Ограничивайте параллелизм (serial/forks), потому что одновременная отправка конфигурации на сотни устройств может перегрузить control plane или вызвать шторм протоколов маршрутизации. Для критичных изменений — canary и пауза между батчами.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Ansible: идемпотентная конфигурация NTP',
                  code: `- name: Enforce NTP
  hosts: campus_switches
  gather_facts: false
  vars:
    ntp_lines:
      - ntp server 192.0.2.10 prefer
      - ntp server 192.0.2.11
  tasks:
    - name: Configure NTP servers
      cisco.ios.ios_config:
        lines: "{{ ntp_lines }}"
        match: line
        save_when: modified

# Проверка без изменений
# ansible-playbook -i inventory.yml ntp.yml --check --diff
# Применение на ограниченном наборе
# ansible-playbook -i inventory.yml ntp.yml --limit campus_switches[0]`,
                },
                {
                  type: 'note',
                  text: 'Ansible не «магически безопасен»: ошибка в шаблоне может уйти на все устройства. Всегда проверяйте diff, ограничивайте target, используйте commit-confirm/rollback и мониторинг после применения. Для сетевых устройств особенно опасны изменения ACL, routing и management-доступа: они могут отрезать управление. Храните резервные копии конфигураций и проверяйте, что они актуальны.',
                },
              ],
            },
            {
              id: 'netadv-l21-s2',
              title: 'Netmiko, NAPALM и модельно-ориентированные API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Netmiko — Python-библиотека для CLI-автоматизации через SSH: подключается к устройству, отправляет show/config-команды, парсит вывод (с TextFSM/NTC templates) и сохраняет конфигурацию. Она проста и работает с множеством вендоров, но зависит от текстового вывода: изменение формата CLI ломает парсер. NAPALM даёт вендор-независимый API: get_facts, get_interfaces, get_bgp_neighbors, load_merge_candidate, compare_config, commit_config. Он удобнее для чтения состояния и конфигурационных изменений, но поддержка функций зависит от драйвера и версии.',
                },
                {
                  type: 'p',
                  text: 'NETCONF/YANG и RESTCONF — модельно-ориентированные интерфейсы: устройство предоставляет структурированные данные по модели YANG, а не текст CLI. NETCONF использует SSH (обычно 830), поддерживает candidate/confirmed-commit и фильтры; RESTCONF — HTTP/JSON. gNMI — gRPC-протокол для телеметрии и конфигурации, OpenConfig — набор YANG-моделей. Эти API лучше подходят для автоматизации и streaming telemetry, но требуют поддержки на устройстве и знаний моделей. Выбор зависит от парка: CLI-автоматизация быстрее внедряется, модельная — надёжнее и масштабируемее.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты автоматизации',
                  head: ['Инструмент', 'Подход', 'Плюсы', 'Ограничения'],
                  rows: [
                    ['Ansible', 'Декларативные модули/CLI', 'Простой старт, идемпотентность', 'Зависит от модулей, параллелизм'],
                    ['Netmiko', 'CLI по SSH', 'Работает почти везде', 'Парсинг текста хрупкий'],
                    ['NAPALM', 'Вендор-независимый API', 'Единые getters и candidates', 'Не все функции поддержаны'],
                    ['NETCONF/YANG', 'Модели данных', 'Структурировано, transactional', 'Нужна поддержка и модели'],
                    ['gNMI/OpenConfig', 'gRPC, YANG', 'Streaming telemetry, высокая частота', 'Сложнее, не все вендоры'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Netmiko: чтение и изменение конфигурации',
                  code: `import os
from netmiko import ConnectHandler

device = {
    "device_type": "cisco_ios",
    "host": "192.0.2.1",
    "username": os.environ["NET_USER"],
    "password": os.environ["NET_PASS"],
    "timeout": 15,
}

with ConnectHandler(**device) as conn:
    output = conn.send_command("show ip interface brief")
    print(output)
    conn.send_config_set([
        "ntp server 192.0.2.10 prefer",
        "ntp server 192.0.2.11",
    ])
    conn.save_config()`,
                },
                {
                  type: 'note',
                  text: 'Не храните пароли в коде и не логируйте их. Используйте environment/secret manager и отдельные учётные записи для автоматизации с минимальными правами. Для массовых изменений применяйте serial-подход и проверяйте состояние после каждого батча. Если устройство не поддерживает NETCONF, не изобретайте свой протокол: стандартизируйте CLI-шаблоны и тесты.',
                },
              ],
            },
            {
              id: 'netadv-l21-s3',
              title: 'IaC, source of truth и пайплайн',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сетевая автоматизация без источника истины превращается в генератор случайных конфигураций. Source of truth (SOT) — IPAM/NetBox, CMDB, Git-репозиторий с описанием сети. Из SOT генерируют intended config (Jinja2/шаблоны), проверяют его (линтеры, тесты, схема) и применяют через Ansible/NAPALM/NETCONF. После применения собирают факты и сравнивают с intended; расхождение — drift. Такой цикл позволяет обнаруживать ручные изменения и восстанавливать конфигурацию. Важно, чтобы SOT был достоверным и обновлялся автоматически, иначе автоматизация масштабирует ошибку.',
                },
                {
                  type: 'p',
                  text: 'Пайплайн: commit → lint/validate → unit-тесты шаблонов → dry-run/check mode → review → canary → rollout → post-checks → drift detection. Для сетевых изменений особенно важны проверки синтаксиса, достижимости management, состояния BGP/OSPF, отсутствия петель и потери маршрутов. Секреты не должны попадать в Git: используйте secret manager или Ansible Vault с ротацией. Резервные копии конфигураций — обязательный шаг; но бэкап без проверки восстановления бесполезен. Версионируйте не только конфигурацию, но и политику/данные.',
                },
                {
                  type: 'list',
                  items: [
                    'SOT: IPAM, VLAN, ASN, интерфейсы, владельцы, сервисы; единый формат и API.',
                    'Шаблоны и генерация: Jinja2/Go templates, тесты на golden configs.',
                    'Валидация: синтаксис, схема, проверка пересечений CIDR, линтеры.',
                    'Dry-run и diff: check mode, compare_config, branch/lab.',
                    'Canary и постепенное применение: сначала один сегмент, затем батчи.',
                    'Post-checks: management, BGP/OSPF, маршруты, сервисы, логи.',
                    'Drift detection и регулярные бэкапы; восстановление проверено.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не пытайтесь автоматизировать всё сразу. Начните с низкорисковых изменений (NTP, SNMP, описания интерфейсов, read-only сбор фактов), отработайте процесс и доверие, затем переходите к VLAN/ACL/routing. Для высокорисковых изменений нужен человек в цикле и план отката. Автоматизация не отменяет инженерное суждение: она ускоряет выполнение, но не гарантирует правильность намерения.',
                },
              ],
            },
            {
              id: 'netadv-l21-s4',
              title: 'Безопасный rollout и drift detection',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Безопасный rollout — это управление blast radius. Сначала проверьте изменение на одном устройстве/сегменте, измерьте ключевые показатели, затем расширяйте. Используйте serial и явный список хостов, исключайте устройства с активными инцидентами. Для routing-изменений проверяйте соседство, маршруты, ECMP и трафик до/после. Для ACL/firewall — тесты из реальных зон и план отката. Если платформа поддерживает commit-confirm, используйте его: если вы не подтвердили изменения, конфигурация откатится. Для NETCONF candidate/confirmed-commit особенно полезен.',
                },
                {
                  type: 'p',
                  text: 'Drift detection: периодически собирайте конфигурацию/факты и сравнивайте с intended. Различайте допустимый drift (например, счётчики, временные данные) и нежелательный (ручные ACL, SNMP community, лишние VLAN). Для каждого drift-алерта нужен владелец и действие: авто-исправление или заявка. Не авто-исправляйте всё подряд: если SOT устарел, вы можете затереть правильное ручное исправление. GitOps-подход — хранить intended в Git, применять через pipeline и блокировать прямые изменения на устройстве (где возможно).',
                },
                {
                  type: 'mermaid',
                  caption: 'Пайплайн сетевой автоматизации',
                  code: `flowchart LR
  SOT["Source of truth"] --> GEN["Шаблоны и генерация"]
  GEN --> CI["CI: lint, dry-run, тесты"]
  CI --> REV["Review и approval"]
  REV --> DEP["Ansible / NAPALM rollout"]
  DEP --> VER["Post-checks и drift detection"]
  VER --> SOT`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверки перед и после применения',
                  code: `# До изменений: сохранить состояние и конфиг
show running-config > backup-$(date +%F).cfg
show ip bgp summary
show ip ospf neighbor
show ip route summary

# Проверка без изменений
ansible-playbook -i inventory.yml site.yml --check --diff --limit campus_switches[0]

# После применения
show ip bgp summary
show ip ospf neighbor
show interfaces status
show logging | include CHANGED|ERR|DOWN

# Повторный запуск должен не менять конфигурацию
ansible-playbook -i inventory.yml site.yml --check --limit campus_switches[0]`,
                },
                {
                  type: 'note',
                  text: 'Проверяйте управление после каждого изменения: если automation потеряла доступ к устройству, она не сможет откатить конфигурацию. Держите out-of-band доступ, таймер отката и резервный канал. Не запускайте массовые изменения в пятницу вечером без дежурства и плана связи. Автоматизация должна быть воспроизводимой, но ответственность за риск остаётся на команде.',
                },
              ],
            },
            {
              id: 'netadv-l21-s5',
              title: 'Проверка: playbook Ansible',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Допишите задачу Ansible: примените список ntp_lines через cisco.ios.ios_config и сохраните конфигурацию только при изменении. Используйте уже заданные hosts, vars и gather_facts.',
                starterCode: `- name: Enforce NTP
  hosts: campus_switches
  gather_facts: false
  vars:
    ntp_lines:
      - ntp server 192.0.2.10 prefer
      - ntp server 192.0.2.11
  tasks:
    - name: Configure NTP servers
      # добавьте модуль и аргументы`,
                placeholder: 'Вставьте задачу с cisco.ios.ios_config',
                mustInclude: [
                  { pattern: 'cisco\\.ios\\.ios_config', message: 'Используйте модуль cisco.ios.ios_config.' },
                  { pattern: 'lines:\\s*["\']?\\{\\{\\s*ntp_lines\\s*\\}\\}', message: 'Передайте список: lines: "{{ ntp_lines }}".' },
                  { pattern: 'save_when:\\s*modified', message: 'Сохраняйте конфигурацию только при изменении: save_when: modified.' },
                ],
                explanation:
                  'Задача: cisco.ios.ios_config с lines: "{{ ntp_lines }}" и save_when: modified. Для идемпотентности можно добавить match: line. Перед применением запустите --check --diff и ограничьте target. Модуль изменяет только то, что отличается от running config.',
              },
            },
          ],
        },
        {
          id: 'netadv-l22',
          title: 'Наблюдаемость сети: метрики, flow-данные и gNMI',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l22-s1',
              title: 'Метрики интерфейсов и BGP: SNMP и Prometheus',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Классический мониторинг сети — SNMP polling: IF-MIB даёт 64-битные счётчики ifHCInOctets/ifHCOutOctets, ошибки, drops, скорость и состояние линка. 32-битные счётчики на 10G+ переполняются за секунды, поэтому используйте HC-версии. Опрос раз в 30–60 секунд даёт тренды, но не видит микровсплески. Prometheus node_exporter экспортирует node_network_* счётчики; для сетевого оборудования используют snmp_exporter или vendor-экспортеры. Счётчики монотонны, поэтому для скорости применяют rate(), а для обнаружения сбросов — resets().',
                },
                {
                  type: 'p',
                  text: 'Утилизация интерфейса — это rate(bytes/s) / speed(bytes/s), а не абсолютный объём. Для дуплекса учитывайте оба направления: 80% на receive и 80% на transmit — это разные очереди, но оба могут влиять на потери. Ошибки и drops важнее средней утилизации: рост CRC/input errors указывает на физику, drops — на перегрузку буферов или policer. Для BGP смотрите состояние сессии, число префиксов, входящие/исходящие обновления, flaps. Метрики должны иметь метки device/interface/peer, но не превращаться в высококардинальные наборы.',
                },
                {
                  type: 'table',
                  caption: 'Что измерять в сети',
                  head: ['Метрика', 'Смысл', 'Типичный сигнал'],
                  rows: [
                    ['ifHCInOctets/OutOctets', 'Байты на интерфейсе', 'rate() для утилизации'],
                    ['ifInErrors/ifOutErrors', 'Ошибки', 'Рост → физика/драйвер'],
                    ['ifInDiscards/ifOutDiscards', 'Дропы', 'Перегрузка/буфер/policer'],
                    ['ifOperStatus', 'Состояние линка', '1 up / 2 down'],
                    ['BGP session state', 'Сессия peer', 'Established, flaps'],
                    ['BGP prefix count', 'Получено/принято', 'Рост/утечка/лимит'],
                    ['conntrack count', 'Таблица соединений', 'Приближение к лимиту'],
                    ['RTT/loss', 'Качество пути', 'p95/p99, потери'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'promql',
                  caption: 'PromQL: утилизация, ошибки и ресеты',
                  code: `# Утилизация приёма в процентах (node_exporter: speed в байтах/с)
100 * rate(node_network_receive_bytes_total{device!~"lo|veth.*"}[5m])
  / clamp_min(node_network_speed_bytes{device!~"lo|veth.*"}, 1)

# Скорость ошибок
rate(node_network_receive_errs_total[5m])

# Счётчик сбрасывался (перезагрузка/переполнение)
resets(node_network_receive_bytes_total[1h]) > 0

# BGP-сессия (имя метрики зависит от экспортера)
bgp_session_state{peer="198.51.100.1"} == 0`,
                },
                {
                  type: 'note',
                  text: 'rate() требует диапазона больше интервала scrape. Для счётчиков сбрасывайтесь на rate, а не на разницу между двумя точками вручную. irate() полезен для мгновенной картины, но шумнее для алертов. Если метрика отсутствует, это не «ноль»: проверьте экспортер, target, labels и права доступа. Отсутствие данных должно быть отдельным алертом.',
                },
              ],
            },
            {
              id: 'netadv-l22-s2',
              title: 'Flow-данные: NetFlow, IPFIX, sFlow и VPC Flow Logs',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Flow-данные описывают поток: source/destination IP, порты, протокол, интерфейсы, AS, bytes/packets, flags, time. NetFlow v5/v9 и IPFIX — flow-протоколы с агрегацией по ключу; sFlow — sampled-подход, который снимает заголовки пакетов с вероятностью (например, 1:1000) и может дать больше контекста при меньшей нагрузке. VPC Flow Logs в облаке — аналог для ENI/подсетей, с ACCEPT/REJECT и опциональными полями. Flow-данные отвечают на «кто с кем и сколько», но не на «что внутри» — для этого нужен packet capture.',
                },
                {
                  type: 'p',
                  text: 'Flow-анализ нужен для top talkers, поиска аномалий, DDoS, утечек, планирования ёмкости и проверки политик. Но у него есть ограничения: sampling может пропустить короткие всплески; агрегация теряет детали; flow-записи не содержат payload; время и часы должны быть синхронизированы. Для расследования инцидента сохраняйте flow-данные с достаточным сроком хранения и фиксируйте, какие поля включены. Приватность: flow-данные могут раскрывать посещаемые адреса и поведение; ограничьте доступ и retention.',
                },
                {
                  type: 'table',
                  caption: 'Источники flow-данных',
                  head: ['Источник', 'Модель', 'Плюсы', 'Ограничения'],
                  rows: [
                    ['NetFlow v9', 'Экспорт flow-записей', 'Широко поддерживается', 'Разные шаблоны, sampling'],
                    ['IPFIX', 'Стандартизованный flow', 'Гибкие поля, расширяемость', 'Требует поддержки'],
                    ['sFlow', 'Sampled packets', 'Меньше нагрузки, контекст', 'Не все потоки видны'],
                    ['VPC Flow Logs', 'Логи потоков облака', 'Интеграция с cloud', 'Стоимость, задержка, поля'],
                    ['Packet capture', 'Полные пакеты', 'Максимальная детализация', 'Дорого, приватность, объём'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не включайте полный flow-экспорт на всех интерфейсах без оценки объёма: коллектор и сеть могут не выдержать. Начните с ключевых границ (WAN, ingress, межзонные линки), настройте sampling и retention. Для DDoS смотрите pps и source distribution, для утечек — destination и bytes, для ёмкости — тренды по направлениям. Flow-записи должны иметь корректные часы; иначе корреляция с логами будет невозможна.',
                },
              ],
            },
            {
              id: 'netadv-l22-s3',
              title: 'Streaming telemetry, gNMI и дизайн наблюдаемости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'SNMP polling плохо масштабируется по частоте: опрос сотен устройств каждые 10 секунд создаёт нагрузку на CPU и сеть. Streaming telemetry (gNMI, dial-out, OpenConfig/YANG) позволяет устройству само отправлять изменения/счётчики с заданной частотой и фильтрацией. Это даёт высокое разрешение для микровсплесков, очередей, BGP-событий и быстрее обнаруживает проблемы. Но растёт объём данных и требования к коллектору; нужны модели, версии и контроль кардинальности. gNMI — gRPC-интерфейс, поддерживающий subscribe (once/poll/stream), get/set и capabilities.',
                },
                {
                  type: 'p',
                  text: 'Дизайн наблюдаемости начинается с вопросов, на которые нужно отвечать: работает ли сервис, где деградация, кто затронут, что изменилось. Используйте золотые сигналы (latency, traffic, errors, saturation), но для сети добавляйте состояние control plane (BGP/OSPF), ёмкость, потери, MTU, DNS, TLS. Алерты должны быть симптомами для пользователя или ранними индикаторами насыщения, а не шумом по каждому счётчику. Для каждого алерта — runbook, владелец, порог, окно и действие. SLO помогают отделить важное от фонового шума.',
                },
                {
                  type: 'list',
                  items: [
                    'Метки: device, interface, peer, site, tenant; избегайте prefix/path/user в качестве меток.',
                    'Recording rules для тяжёлых запросов и алертов; raw-данные храните с нужным retention.',
                    'Разделяйте метрики, логи, flow и pcap по стоимости и назначению.',
                    'Контролируйте кардинальность: число интерфейсов × устройств × пиров.',
                    'Проверяйте, что отсутствие данных и устаревание метрик алертятся отдельно.',
                    'Для gNMI — версии моделей, подписки, backpressure и буферизация на коллекторе.',
                    'Связывайте алерты с runbook и dashboards; не оставляйте «просто график».',
                  ],
                },
                {
                  type: 'note',
                  text: 'Больше метрик не значит больше наблюдаемости. Если алертов тысячи и они шумят, команда перестаёт на них реагировать. Начните с ключевых SLO и симптомов, затем добавляйте диагностические метрики. Для сетевых инцидентов важны не только графики, но и возможность быстро получить pcap, flow и конфигурацию за нужный период.',
                },
              ],
            },
            {
              id: 'netadv-l22-s4',
              title: 'PromQL, алерты и runbook',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'PromQL позволяет вычислять скорость, отношения, агрегаты и прогнозы. Для счётчиков используйте rate()/increase() с окном, покрывающим несколько scrape-интервалов; для доли ошибок — sum(rate(errors[5m])) / sum(rate(requests[5m])). Осторожно с делением на ноль и отсутствием серий: используйте clamp_min, or vector(0), unless/and, чтобы алерт не пропадал и не шумел. Алерт должен иметь for, чтобы не срабатывать на единичный выброс, и severity. Для насыщения интерфейса используйте прогноз (predict_linear) или порог + for; для BGP — состояние сессии и флапы.',
                },
                {
                  type: 'p',
                  text: 'Алерты настраивайте на симптомы: рост ошибок/задержки, недоступность, потеря маршрутов, исчерпание ресурсов. Диагностические метрики (CPU, температура, счётчики) полезны для расследования, но не всегда достойны страницы. Для каждого алерта напишите runbook: что проверить, какие команды, где логи, кто владелец, когда эскалировать. Проверяйте алерты в тесте/на staging, чтобы убедиться, что они срабатывают и не шумят. После инцидента пересматривайте пороги и добавляйте недостающие метрики.',
                },
                {
                  type: 'mermaid',
                  caption: 'Поток телеметрии и алертинга',
                  code: `flowchart LR
  D["Устройства: SNMP, gNMI"] --> C["Collector / exporter"]
  C --> P["Prometheus / TSDB"]
  F["Flow collector"] --> L["Flow / logs storage"]
  P --> A["Alertmanager"]
  A --> R["Runbook / on-call"]
  L --> DASH["Dashboards и расследование"]
  P --> DASH`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Prometheus alert: высокая утилизация интерфейса',
                  code: `groups:
  - name: network
    rules:
      - alert: InterfaceUtilizationHigh
        expr: >
          100 * rate(node_network_receive_bytes_total{device!~"lo|veth.*"}[5m])
          / clamp_min(node_network_speed_bytes{device!~"lo|veth.*"}, 1) > 80
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Высокая утилизация интерфейса"
          description: "{{ $labels.instance }} {{ $labels.device }} > 80% в течение 10 минут"
          runbook: "Проверить top talkers, ошибки/drops, ECMP и изменения трафика"`,
                },
                {
                  type: 'note',
                  text: 'Алерт на 80% утилизации без контекста может быть бесполезен: 80% на резервном линке — норма, а 40% с ростом ошибок — проблема. Учитывайте роль интерфейса, baseline и прогноз. Для транзитных линков смотрите оба направления и очередь; для серверных — ошибки и drops. Не ставьте алерты на каждый счётчик: приоритет — влияние на сервис.',
                },
              ],
            },
            {
              id: 'netadv-l22-s5',
              title: 'Проверка: PromQL rate',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в PromQL-запросе.',
                text: 'Чтобы получить байты в секунду из счётчика node_network_receive_bytes_total, применяют функцию ____. Для окна 5 минут запрос выглядит как rate(node_network_receive_bytes_total[____]).',
                blanks: [
                  { accepted: ['rate'], hint: 'Функция PromQL для скорости роста счётчика' },
                  { accepted: ['5m', '5 m', '5 минут'], hint: 'Окно в минутах' },
                ],
                explanation:
                  'rate() вычисляет среднюю скорость роста счётчика за указанное окно и корректно обрабатывает сбросы. Запись [5m] задаёт окно 5 минут. Окно должно быть больше интервала scrape, иначе возможны пропуски и шум.',
              },
            },
          ],
        },
        {
          id: 'netadv-l23',
          title: 'Packet capture, производительность и MTU/MSS',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l23-s1',
              title: 'Где и как снимать трафик',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Точка захвата определяет, что вы увидите. На хосте вы видите трафик процесса/интерфейса, но не весь путь; на SPAN/RSPAN-порте коммутатора — зеркало выбранных портов/VLAN, но коммутатор может отбрасывать пакеты под нагрузкой и не показывать некоторые служебные кадры. TAP — пассивный оптический/электрический разветвитель, который не влияет на линк, но добавляет точку и стоимость. ERSPAN инкапсулирует зеркало в GRE/IP для передачи на удалённый коллектор. Для полной картины иногда нужны захваты на обоих концах и синхронизация часов.',
                },
                {
                  type: 'p',
                  text: 'На хосте учитывайте offloads: GRO/LRO/TSO/GSO могут собирать большие сегменты до того, как вы их увидите, поэтому в tcpdump появляются «странные» кадры размером больше MTU. Для точного анализа отключайте offload на выделенном интерфейсе/VM, но не на production-интерфейсе без оценки влияния. Используйте snaplen, чтобы не сохранять лишнее, и фильтр BPF, чтобы не тратить CPU/диск на весь трафик. Записывайте в файл с ротацией (`-C`, `-W`), контролируйте свободное место и права доступа. pcap может содержать персональные данные и секреты — храните его ограниченно и удаляйте по retention.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Безопасный захват и ротация',
                  code: `ip -s link show dev eth0
ethtool -k eth0 | grep -E 'generic-receive-offload|tcp-segmentation-offload|large-receive-offload'

# Фильтр на хосте: только нужный поток, snaplen 0 (полный пакет)
tcpdump -i eth0 -nn -tttt -s 0 -c 1000 'host 10.20.0.10 and port 443'

# Запись с ротацией: 100 MB на файл, 10 файлов
tcpdump -i eth0 -s 0 -w /var/tmp/cap-$(date +%s).pcap -C 100 -W 10 'host 10.20.0.10'

# Остановить захват, когда закончили
pkill -INT tcpdump
ls -lh /var/tmp/*.pcap`,
                },
                {
                  type: 'note',
                  text: 'Захват на коммутаторе не гарантирует, что вы увидите все пакеты: при перегрузке CPU/буфера зеркалирование теряет кадры. Если проблема периодическая, увеличьте окно захвата, но не оставляйте его навсегда. Для длительного мониторинга используйте flow-данные и счётчики, а pcap — точечно. Не запускайте tcpdump без фильтра на 100G-интерфейсе.',
                },
              ],
            },
            {
              id: 'netadv-l23-s2',
              title: 'tcpdump и Wireshark: чтение проблем TCP',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Базовые фильтры tcpdump: host, net, port, portrange, src/dst, tcp/udp/icmp/icmp6, vlan. Для флагов TCP: `tcp[tcpflags] & (tcp-syn|tcp-rst) != 0`. Для DNS — port 53, для TLS — port 443 (но не расшифровка). При анализе ищите: SYN без SYN-ACK (фильтр/маршрут/backend), SYN-ACK без ACK (возврат/асимметрия), повторные SYN (таймаут), RST (закрытие/отказ), dup ACK и retransmissions (потери/перегрузка), zero window (медленное приложение), большие времена установления (DNS/TLS/connect). Wireshark даёт follow TCP stream, Expert Info, TCP analysis flags, IO Graph и relative sequence numbers; tshark удобен для фильтрации pcap в скриптах.',
                },
                {
                  type: 'p',
                  text: 'Не делайте выводов только по числу retransmissions: они могут быть вызваны не потерей, а перегрузкой, дублированием пакетов или сбоем offload. Смотрите тренд во времени, RTT, окно и долю потерь. Для TLS-проблем pcap покажет handshake и alert, но не содержимое; для приложений с шифрованием нужны логи/метрики. Если используете SSLKEYLOGFILE для расшифровки, это чувствительные ключи; никогда не включайте на production для чужих клиентов. Для установления причины задержки сопоставляйте времена в pcap с логами приложения и балансировщика.',
                },
                {
                  type: 'table',
                  caption: 'Что искать в захвате',
                  head: ['Наблюдение', 'Возможная причина', 'Что проверить'],
                  rows: [
                    ['SYN без ответа', 'Фильтр, маршрут, backend down', 'ACL, route, health check'],
                    ['SYN-ACK без ACK', 'Обратный путь/асимметрия', 'Маршрут, firewall, NAT'],
                    ['Много retransmissions', 'Потери, перегрузка, offload', 'Счётчики, qdisc, RTT, pcap на обоих концах'],
                    ['Dup ACK', 'Потеря сегмента/переупорядочивание', 'TCP analysis, путь'],
                    ['Zero window', 'Медленное приложение/БД', 'Логи, CPU, блокировки'],
                    ['RST после запроса', 'Backend закрыл/таймаут', 'Логи backend, LB timeout'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Фильтры и разбор pcap',
                  code: `# Только SYN/RST
tcpdump -i any -nn 'tcp[tcpflags] & (tcp-syn|tcp-rst) != 0' -c 50

# Конкретный сервер и порт
tcpdump -i eth0 -nn 'host 10.20.0.10 and tcp port 443' -c 100

# Чтение сохранённого файла
tcpdump -nn -tttt -r /var/tmp/cap.pcap | head -50
tshark -r /var/tmp/cap.pcap -Y 'tcp.flags.reset == 1' | head
tshark -r /var/tmp/cap.pcap -q -z conv,tcp
capinfos /var/tmp/cap.pcap`,
                },
                {
                  type: 'note',
                  text: 'Для проблем с DNS/TLS/HTTP полезно снимать на клиенте и на backend одновременно. Если на клиенте TLS handshake завершается, а backend видит другой SNI/сертификат, проблема в промежуточном прокси. Если пакеты не доходят до backend, но клиент видит SYN-ACK, возможно, отвечает балансировщик или middlebox. Сравнение pcap с обеих сторон — самый быстрый способ локализовать сегмент.',
                },
              ],
            },
            {
              id: 'netadv-l23-s3',
              title: 'Производительность: BDP, окно, congestion и MTU',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Пропускная способность TCP ограничена не только полосой, но и произведением bandwidth × RTT (BDP). Для 1 Гбит/с и RTT 100 мс BDP = 12,5 МБ: чтобы загрузить канал, окно должно быть не меньше, а на практике с запасом. Без window scaling TCP ограничен 64 КБ окном, что на высоком RTT даёт единицы Мбит/с. Современные ядра включают window scaling, но приложения/прокси могут ограничивать буферы. Congestion control (CUBIC, BBR) влияет на поведение при потерях и задержке; bufferbloat (большие очереди) увеличивает RTT и ухудшает интерактивность, даже если throughput высок.',
                },
                {
                  type: 'p',
                  text: 'MTU и MSS: для Ethernet MTU 1500, IPv4-заголовок 20, TCP-заголовок 20 → MSS 1460; для IPv6 — 1440. Инкапсуляции (VXLAN, GRE, IPsec, WireGuard) уменьшают доступный MSS. Path MTU Discovery (PMTUD) использует ICMP Fragmentation Needed (IPv4) или Packet Too Big (IPv6). Если ICMP блокируется, возникает blackhole: small packets проходят, большие нет. Решения: разрешить нужные ICMP, MSS clamping на туннелях/прокси, уменьшение MTU, проверка PMTU. Jumbo frames (9000) работают только если весь путь и все устройства поддерживают; иначе — фрагментация/потери и трудноуловимые проблемы.',
                },
                {
                  type: 'table',
                  caption: 'Метрики производительности',
                  head: ['Метрика', 'Что означает', 'Как измерить'],
                  rows: [
                    ['Throughput', 'Биты/с полезной нагрузки', 'iperf3, счётчики интерфейса'],
                    ['RTT', 'Задержка туда-обратно', 'ping, mtr, TCP analysis'],
                    ['Loss', 'Доля потерянных пакетов', 'счётчики, pcap, mtr'],
                    ['Retransmits', 'Повторные сегменты TCP', 'ss -ti, tcpdump'],
                    ['BDP', 'Bandwidth × RTT', 'Расчёт, окно TCP'],
                    ['PPS', 'Пакетов в секунду', 'счётчики, iperf3 UDP'],
                    ['MTU/MSS', 'Максимальный размер', 'ping -M do, ip link, tracepath'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка MTU и TCP-окна',
                  code: `ip link show dev eth0
ip route get 10.20.0.10
ping -M do -s 1472 -c 2 10.20.0.10
ping -M do -s 1400 -c 2 10.20.0.10
tracepath 10.20.0.10
ss -tin
sysctl net.ipv4.tcp_congestion_control
sysctl net.core.rmem_max
sysctl net.ipv4.tcp_rmem`,
                },
                {
                  type: 'note',
                  text: 'Размер 1472 в ping -M do -s относится к IPv4: 1472 + 8 ICMP + 20 IP = 1500. Для IPv6 размер другой, и ICMPv6 Packet Too Big обязателен. Если ping с 1472 не проходит, не сразу уменьшайте MTU на всех интерфейсах: найдите участок с ограничением (туннель, VPN, провайдер) и проверьте PMTU. MSS clamping на TCP-прокси — точечное решение, но он не помогает UDP и не заменяет исправление MTU.',
                },
              ],
            },
            {
              id: 'netadv-l23-s4',
              title: 'Бенчмарки и диагностика потерь',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'iperf3 измеряет TCP/UDP throughput между двумя хостами. Запускайте сервер на целевом узле, клиент — с параметрами `-t`, `-P` (параллельные потоки), `-R` (reverse), `-b` (UDP bandwidth), `-u` (UDP), `-i` (интервал). Для проверки сети используйте несколько потоков и разные размеры; один поток может не заполнить высокоскоростной канал из-за окна/CPU. UDP-тест показывает потери и jitter, но может перегрузить сеть; не запускайте его без предупреждения. Результат iperf3 — не SLA: приложение может иметь другие паттерны и TLS/HTTP overhead. Сравнивайте L3/L4 и L7, до/после изменений, с baseline.',
                },
                {
                  type: 'p',
                  text: 'При потерях проверьте: счётчики интерфейсов (CRC, drops), очереди qdisc (`tc -s qdisc`), softirq/CPU, `dropwatch`/`nstat`, ring buffers (`ethtool -g`), offloads и conntrack. Если потери на одном линке — физика/перегрузка; если на нескольких — приложение/буферы/маршрут. Для высокого RTT смотрите bufferbloat: `tc -s qdisc` на egress, AQM (fq_codel), размеры буферов. Для CPU-ограничения — распределение softirq по ядрам, RPS/RFS, IRQ affinity; но не меняйте их без измерений. Проверяйте, что тест не упирается в диск/CPU/один поток, а не в сеть.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'iperf3 и диагностика',
                  code: `# На сервере
iperf3 -s

# На клиенте: 4 потока, 30 секунд, обратное направление
iperf3 -c 10.20.0.10 -t 30 -P 4
iperf3 -c 10.20.0.10 -t 30 -P 4 -R
iperf3 -c 10.20.0.10 -u -b 1G -t 10

# Диагностика потерь и очередей
ip -s link show dev eth0
ethtool -S eth0 | grep -Ei 'drop|err|crc|miss|over'
ethtool -g eth0
tc -s qdisc show dev eth0
nstat -az | grep -Ei 'drop|error|retrans'
ss -tin | head -40
mpstat -P ALL 1 5`,
                },
                {
                  type: 'note',
                  text: 'Не делайте вывод «сеть виновата» по одному iperf3. Проверьте, сколько потоков, какой размер пакета, какие CPU и очереди, нет ли одновременно другого трафика. Для приложений с TLS/HTTP важнее время до первого байта и p99, а не максимальный throughput. Тестируйте в одинаковых условиях и документируйте параметры, иначе сравнение бессмысленно.',
                },
              ],
            },
            {
              id: 'netadv-l23-s5',
              title: 'Проверка: размер payload для MTU 1500',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой размер данных нужно указать в ping -M do -s, чтобы IPv4-пакет с ICMP-заголовком 8 байт и IP-заголовком 20 байт ровно помещался в MTU 1500?',
                accepted: ['1472', '1472 байта', '1472 bytes'],
                placeholder: 'Число байт',
                hint: '1500 − 20 (IPv4) − 8 (ICMP).',
                explanation:
                  '1472 + 8 (ICMP) + 20 (IPv4) = 1500 байт. Успешный ping с -M do -s 1472 означает, что путь поддерживает MTU 1500 и PMTUD не блокирован. Для IPv6 расчёт другой: заголовок 40 байт, ICMPv6 — 8 байт.',
              },
            },
          ],
        },
        {
          id: 'netadv-l24',
          title: 'Incident troubleshooting и design review',
          minutes: 45,
          steps: [
            {
              id: 'netadv-l24-s1',
              title: 'Методология диагностики инцидента',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сетевой инцидент почти всегда начинается с неполной информации. Первое — зафиксировать impact: какие сервисы, пользователи, регионы, направления трафика затронуты, когда началось, что изменилось. Не начинайте с гипотезы «сломался BGP»; начните с фактов. Проверьте последние изменения (деплой, конфиг, ACL, сертификат, DNS, обновление), но не делайте выводов только по корреляции. Сравните работающий и неработающий сегмент/хост: различия часто указывают на причину быстрее, чем чтение всех конфигов.',
                },
                {
                  type: 'p',
                  text: 'Идите по слоям и границам: физика/линк → VLAN/ARP/ND → IP/маршрут → NAT/firewall → DNS → TLS → LB/прокси → приложение. На каждом слое собирайте доказательства: счётчики, pcap, таблицы, логи. Формулируйте гипотезы и проверяйте их по одной, но допускайте параллельные проверки, если они не мешают. Используйте bisect: сузьте путь между клиентом и сервером, проверяя промежуточные точки. Не вносите изменения, пока не понимаете, что они изменят и как откатить. В инциденте безопасное смягчение (rollback, переключение, ограничение) может быть важнее полного понимания причины; но фиксируйте, что именно сделали.',
                },
                {
                  type: 'mermaid',
                  caption: 'Поток реакции на сетевой инцидент',
                  code: `flowchart TD
  A["Инцидент"] --> B["Impact и время начала"]
  B --> C["Сбор доказательств"]
  C --> D["Локализация слоя и сегмента"]
  D --> E["Смягчение или откат"]
  E --> F["Подтверждение восстановления"]
  F --> G["Postmortem и действия"]`,
                },
                {
                  type: 'note',
                  text: 'Не меняйте несколько вещей одновременно: вы потеряете причинно-следственную связь. Если изменение нужно срочно, зафиксируйте исходное состояние, примените одно изменение, проверьте результат. Ведите timeline с временем UTC и кто что сделал. Это поможет и в момент инцидента, и на postmortem. Не удаляйте логи и pcap до завершения разбора.',
                },
              ],
            },
            {
              id: 'netadv-l24-s2',
              title: 'Плейбуки: потери, задержка, MTU, DNS, BGP и L2',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Packet loss: проверьте счётчики интерфейсов, ошибки CRC, drops, очереди, MTU. Если потери только на больших пакетах — подозревайте PMTU blackhole, туннель или фрагментацию. Latency: измерьте RTT на разных хопах, сравните с baseline, проверьте congestion/bufferbloat, DNS-резолвинг, TLS handshake, LB queue. Asymmetric routing: запрос и ответ идут разными путями; stateful firewall/NAT может сбрасывать, а TCP — страдать от reordering. Проверьте маршруты в обе стороны и policy routing. MTU blackhole: small packets работают, большие зависают; проверьте ping -M do, ICMP, MSS clamping, инкапсуляции.',
                },
                {
                  type: 'p',
                  text: 'DNS: проверьте, какой резолвер отвечает, кэш, search-домены, DNSSEC, NetworkPolicy/файрвол на 53, CoreDNS. BGP flap: смотрите логи, таймеры, BFD, ошибки интерфейса, CPU, prefix limits, максимальные обновления; флап может быть следствием нестабильного линка. L2 loop: broadcast storm, MAC flapping, STP topology, ошибки на портах. Для каждого плейбука заранее определите владельца, команды, критерии эскалации и безопасные действия. В инциденте не запускайте тяжёлые команды (debug all, tcpdump без фильтра) на критичном устройстве без оценки.',
                },
                {
                  type: 'table',
                  caption: 'Быстрые проверки по симптомам',
                  head: ['Симптом', 'Первые проверки', 'Команды'],
                  rows: [
                    ['Пропал сервис', 'DNS, LB health, backend, маршрут', 'dig, curl, show ip route, health-check'],
                    ['Потери', 'Ошибки/drops, MTU, очереди', 'ip -s link, ethtool -S, ping -M do'],
                    ['Высокая задержка', 'RTT, DNS, TLS, LB queue, CPU', 'mtr, curl timing, ss, metrics'],
                    ['Только большие пакеты', 'PMTU, туннель, MSS', 'ping -M do, tracepath, ip link'],
                    ['BGP flap', 'Логи, BFD, линк, prefix limit', 'show bgp summary, show logging'],
                    ['Широковещательный шторм', 'STP, MAC flapping, петля', 'show spanning-tree, bridge fdb'],
                    ['Массовые 502/504', 'Backend health, timeouts, maxconn', 'LB logs, curl direct, ss'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Диагностический набор',
                  code: `date -u
ip -s link show
ip route get 10.20.0.10
ip neigh show
ss -s
ss -tin | head -40
mtr -rwzc 20 10.20.0.10
dig @10.0.0.53 api.example.net A +time=2 +tries=1
curl -sS -o /dev/null -w 'dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} total=%{time_total}\\n' https://api.example.net/health
tcpdump -i any -nn 'host 10.20.0.10 and tcp port 443' -c 100
journalctl -u nginx -n 100 --no-pager`,
                },
                {
                  type: 'note',
                  text: 'Плейбук — не догма. Если симптом не укладывается в привычную картину, вернитесь к фактам и слоям. Не игнорируйте «мелкие» признаки: рост retransmissions, единичные ошибки CRC, изменение TTL, новый MAC, неожиданный ARP. Часто причина — недавнее изменение, о котором не сообщили. Проверяйте Git/CI, DNS, сертификаты и конфигурацию сети, а не только приложение.',
                },
              ],
            },
            {
              id: 'netadv-l24-s3',
              title: 'Design review: на что смотреть до запуска',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Design review начинается с требований: какие сервисы, пользователи, объёмы, задержка, доступность, RTO/RPO, безопасность и бюджет. Затем — топология и failure domains: что произойдёт при отказе линка, устройства, AZ, региона, DNS, контроллера, IdP? Есть ли N+1 или N+2, как переключается трафик, сколько времени занимает сходимость? Проверьте control plane: BGP/OSPF/EVPN, размеры таблиц, таймеры, max-prefix, лимиты, HA контроллеров. Data plane: ECMP, MTU, инкапсуляции, ACL/firewall, NAT, LB. Observability: метрики, логи, flow, pcap, алерты, runbooks.',
                },
                {
                  type: 'p',
                  text: 'Отдельно проверьте адресацию и имена: IPAM, отсутствие пересечений, IPv6, DNS-зоны, TTL, split-horizon, сертификаты и PKI. Безопасность: сегментация, identity, default-deny, управляющий доступ, секреты, DDoS, egress. Автоматизация: SOT, шаблоны, тесты, откат, drift. Эксплуатация: кто владеет, как обновляется, как масштабируется, что мониторится, какие SLO, как проводится capacity planning. Не забудьте про стоимость: cross-AZ, egress, NAT, лицензии, поддержка. Хороший review ищет не только «что сломается», но и «как мы узнаем и что сделаем».',
                },
                {
                  type: 'list',
                  items: [
                    'Требования и SLO: доступность, задержка, throughput, RTO/RPO.',
                    'Failure domains: линк, устройство, AZ, регион, DNS, IdP, control plane.',
                    'Сходимость: таймеры, BFD, ECMP, backup-пути, blackhole detection.',
                    'Адресация и имена: IPAM, IPv6, DNS, TTL, сертификаты, SNI.',
                    'Безопасность: зоны, ACL, identity, управляющий доступ, секреты, DDoS.',
                    'MTU и инкапсуляции: overhead, PMTU, MSS, jumbo frames.',
                    'Наблюдаемость: метрики, логи, flow, pcap, алерты, runbook.',
                    'Автоматизация: SOT, CI, canary, rollback, drift detection.',
                    'Стоимость и эксплуатация: владелец, on-call, capacity, лицензии.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Design review без тестов — это мнение. Проверьте ключевые сценарии в lab/staging: отказ линка, отказ AZ, потеря BGP-сессии, переполнение conntrack, MTU 1500/9000, DNS-сбой, истечение сертификата, DDoS-нагрузку. Зафиксируйте результаты и ограничения. Если тест невозможен, явно укажите риск и план мониторинга. Не подписывайте дизайн, который нельзя пронаблюдать или откатить.',
                },
              ],
            },
            {
              id: 'netadv-l24-s4',
              title: 'Postmortem и непрерывное улучшение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Postmortem — это не поиск виноватого, а извлечение уроков. Зафиксируйте timeline в UTC: когда началось, когда обнаружили, когда локализовали, что меняли, когда восстановили. Опишите impact в терминах пользователей и бизнеса. Найдите contributing factors: технические, организационные, процессные. «Человек ошибся» — не корневая причина; спросите, почему система позволила ошибке привести к инциденту, почему не было защиты/теста/алерта. Отделите trigger (что запустило) от underlying causes (почему это стало возможным).',
                },
                {
                  type: 'p',
                  text: 'Корректирующие действия должны быть конкретными: что сделать, кто владелец, срок, как проверить. Не ограничивайтесь «быть внимательнее» и «улучшить мониторинг». Для каждого действия оцените приоритет и риск. Проверьте, что действия выполнены, иначе инцидент повторится. Регулярно проводите game days и chaos-эксперименты в контролируемой среде: отказ линка, BGP-сессии, DNS, сертификата, LB. Обновляйте runbooks, схемы, IPAM и обучение. SLO и error budget помогают понять, когда инвестировать в надёжность.',
                },
                {
                  type: 'list',
                  items: [
                    'Impact: кто и как затронут, длительность, бизнес-эффект.',
                    'Timeline (UTC): обнаружение, локализация, изменения, восстановление.',
                    'Trigger и contributing factors, а не поиск виноватого.',
                    'Корректирующие действия с владельцем, сроком и проверкой.',
                    'Проверка выполнения действий и повторный пересмотр дизайна.',
                    'Game days, chaos-эксперименты, обновление runbook и обучение.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не превращайте postmortem в длинный документ, который никто не читает. Короткий, честный разбор с конкретными действиями полезнее. Публикуйте его внутри команды (с учётом чувствительности данных), отслеживайте выполнение действий. Если один и тот же инцидент повторяется, значит, корректирующие действия не устранили причину. Пересмотрите дизайн, а не только процедуры.',
                },
              ],
            },
            {
              id: 'netadv-l24-s5',
              title: 'Проверка: порядок реакции на инцидент',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расположите этапы реакции на сетевой инцидент в правильном порядке.',
                items: [
                  'Зафиксировать impact и время начала',
                  'Собрать доказательства и проверить последние изменения',
                  'Локализовать слой и сегмент',
                  'Применить безопасное смягчение или откат',
                  'Подтвердить восстановление сервиса',
                  'Провести postmortem и корректирующие действия',
                ],
                correct: [
                  'Зафиксировать impact и время начала',
                  'Собрать доказательства и проверить последние изменения',
                  'Локализовать слой и сегмент',
                  'Применить безопасное смягчение или откат',
                  'Подтвердить восстановление сервиса',
                  'Провести postmortem и корректирующие действия',
                ],
                explanation:
                  'Сначала фиксируют impact и timeline, затем собирают факты и проверяют изменения. После локализации слоя/сегмента применяют безопасное смягчение или откат, подтверждают восстановление и только затем проводят postmortem. В реальном инциденте допустимы параллельные проверки и раннее смягчение, но порядок фиксации и обучения сохраняется.',
              },
            },
          ],
        },
      ],
    },
  ],
};

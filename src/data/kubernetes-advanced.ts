import type { Course } from './types';

export const k8sAdvancedCourse: Course = {
  slug: 'kubernetes-advanced',
  title: 'Kubernetes: продвинуто',
  subtitle: 'Ingress, NetworkPolicy, хранилища, RBAC, безопасность, Helm и Kustomize',
  description:
    'Продвинутый курс по Kubernetes для тех, кто уже освоил базовые абстракции. Разберём сеть глубоко (Service types, Ingress, NetworkPolicy, DNS), хранилища (PV, PVC, StorageClass, StatefulSet + PVC), RBAC и безопасность (ServiceAccount, роли, Pod Security Standards, securityContext), а также пакетные менеджеры для Kubernetes — Helm (шаблонизация, релизы) и Kustomize (overlays). Практика на реальных манифестах: PostgreSQL в StatefulSet, Ingress с TLS, NetworkPolicy.',
  level: 'Продвинутый',
  tags: ['Kubernetes', 'DevOps', 'Ingress', 'Helm', 'Безопасность'],
  accent: '#7c5cff',
  icon: 'helm-advanced',
  outcomes: [
    'Настраивать сеть: ClusterIP, NodePort, LoadBalancer, Headless, Ingress, NetworkPolicy',
    'Управлять хранилищами через PV, PVC, StorageClass, PVC templates',
    'Настраивать RBAC: Role, ClusterRole, RoleBinding, ServiceAccount',
    'Применять securityContext и Pod Security Standards',
    'Упаковывать манифесты в Helm-чарты и управлять релизами',
    'Использовать Kustomize для оверлеев окружений',
  ],
  requirements: [
    'Пройден курс «Kubernetes: основы»',
    'Понимание подов, деплойментов, сервисов',
    'Опыт работы с kubectl',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Сеть (было k8-m5)
    // ─────────────────────────────────────────────
    {
      id: 'k8-a-m1',
      title: 'Сеть: Service, Ingress, NetworkPolicy',
      lessons: [
        {
          id: 'k8-l12',
          title: 'Service types глубоко',
          minutes: 30,
          steps: [
            {
              id: 'k8-l12-s1',
              title: 'Четыре типа Service',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Service types',
                  head: ['Тип', 'Доступ', 'Для чего'],
                  rows: [
                    ['ClusterIP', 'Только внутри кластера', 'Стандарт для межсервисного общения'],
                    ['NodePort', 'Порт на каждом узле (30000–32767)', 'Быстрый доступ без облачного LB'],
                    ['LoadBalancer', 'Внешний IP через облако', 'Публичные сервисы в облаке'],
                    ['ExternalName', 'DNS CNAME на внешний домен', 'Мост к внешнему сервису'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Все четыре типа',
                  code: `# ClusterIP (по умолчанию)
apiVersion: v1
kind: Service
metadata:
  name: backend
spec:
  type: ClusterIP
  selector:
    app: backend
  ports:
    - port: 80
      targetPort: 8000
---
# NodePort
apiVersion: v1
kind: Service
metadata:
  name: backend-np
spec:
  type: NodePort
  selector:
    app: backend
  ports:
    - port: 80
      targetPort: 8000
      nodePort: 30080    # опционально; иначе выделится случайный
---
# LoadBalancer (в облаке — выдаст внешний IP)
apiVersion: v1
kind: Service
metadata:
  name: backend-lb
spec:
  type: LoadBalancer
  selector:
    app: backend
  ports:
    - port: 80
      targetPort: 8000
---
# ExternalName (без selector!)
apiVersion: v1
kind: Service
metadata:
  name: external-db
spec:
  type: ExternalName
  externalName: db.prod.example.com`,
                },
                { type: 'note', text: 'LoadBalancer в облаке (EKS, GKE, AKS) создаёт реальный LB с публичным IP — это дорого, если сервисов много. Для множества сервисов — один Ingress + внутри ClusterIP. Это стандартная практика.' },
                {
                  type: 'p',
                  text: 'За ClusterIP не стоит ни один процесс: ни один узел не слушает этот адрес. kube-proxy на каждом узле программирует в ядре правила DNAT — пакет на 10.96.45.12:80 переписывается на IP конкретного пода из EndpointSlice, а обратный адрес подменяется симметрично, поэтому клиент не замечает разницы. Отсюда два следствия: ping по ClusterIP не работает (ICMP не проходит DNAT), а балансировка происходит на уровне соединения — выбранный под фиксируется на всё время жизни TCP-сессии, и HTTP/2 или gRPC с мультиплексированием «прилипают» к одному поду, даже если реплик десять. Третий источник адресов — EndpointSlice: именно из них контроллер и kube-proxy берут попадания, а не из устаревшего Endpoints в каждом Service.',
                },
                {
                  type: 'list',
                  items: [
                    'iptables — исторический режим: цепочки KUBE-SVC/KUBE-SEP, случайный выбор пода, обновление тысяч правил линейно дорогое',
                    'IPVS — hash-таблицы в ядре, алгоритмы rr/lc/dh/sh, заметно лучше при десятках тысяч Service',
                    'nftables — новый режим kube-proxy (1.29+): быстрее обновляет правила и уходит от legacy-цепочек',
                    'eBPF (Cilium) — Service не проходит через kube-proxy: DNAT в сетевом стеке пода, есть DSR и socket-level balancing',
                    'externalTrafficPolicy: Local при одной реплике даёт 503 на узлах без пода — трафик не «перекидывается», а отбрасывается',
                    'Проверить адреса: kubectl get svc backend -o wide и kubectl get endpointslices -l kubernetes.io/service-name=backend',
                  ],
                },
                {
                  type: 'code',
                  caption: 'Service без selector: внешний адрес под видом кластерного',
                  lang: 'yaml',
                  code: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: legacy-db\nspec:\n  ports:\n    - name: postgres\n      port: 5432\n      targetPort: 5432\n      appProtocol: postgresql\n---\napiVersion: discovery.k8s.io/v1\nkind: EndpointSlice\nmetadata:\n  name: legacy-db-1\n  labels:\n    kubernetes.io/service-name: legacy-db\naddressType: IPv4\nports:\n  - name: postgres\n    port: 5432\n    protocol: TCP\nendpoints:\n  - addresses: ["10.20.0.14"]\n    conditions:\n      ready: true',
                },
                {
                  type: 'table',
                  caption: 'Поля Service, которые чаще всего спрашивают на собеседовании',
                  head: ['Поле', 'Значение', 'Поведение'],
                  rows: [
                    ['externalTrafficPolicy', 'Cluster (по умолчанию)', 'балансировка по всем подам, лишний хоп внутри кластера, SNAT — реальный IP клиента теряется'],
                    ['externalTrafficPolicy', 'Local', 'трафик идёт только на поды узла, куда он пришёл; client IP сохраняется; узлы без подов получают 503'],
                    ['internalTrafficPolicy', 'Local', 'внутрикластерный трафик остаётся на узле: экономия хопа, но неравномерность нагрузки'],
                    ['sessionAffinity', 'None или ClientIP', 'привязка клиента к поду на timeoutSeconds; cookie-affinity есть только у Ingress'],
                    ['ipFamilyPolicy', 'Single/DualStack', 'dual-stack: две ClusterIP в spec.clusterIPs и AAAA-записи в CoreDNS'],
                    ['loadBalancerClass', 'своё имя', 'какая реализация обслуживает LoadBalancer, если их несколько (MetalLB, облако, kube-vip)'],
                    ['appProtocol', 'postgresql, http, grpc', 'подсказка для mesh и Gateway API, по какому протоколу говорить с портом'],
                  ],
                },
              ],
            },
            {
              id: 'k8-l12-s2',
              title: 'Headless и sessionAffinity',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Headless (clusterIP: None)',
                  code: `apiVersion: v1
kind: Service
metadata:
  name: postgres-headless
spec:
  clusterIP: None         # ← headless
  selector:
    app: postgres
  ports:
    - port: 5432

# DNS:
#   postgres-0.postgres-headless → IP пода postgres-0
#   postgres-1.postgres-headless → IP пода postgres-1
#   postgres-headless → все IP (round-robin)`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'sessionAffinity: клиент ходит на тот же под',
                  code: `apiVersion: v1
kind: Service
metadata:
  name: sticky-svc
spec:
  selector:
    app: myapp
  sessionAffinity: ClientIP
  sessionAffinityConfig:
    clientIP:
      timeoutSeconds: 10800    # 3 часа`,
                },
                {
                  type: 'list',
                  items: [
                    'Headless — DNS на каждый под, для StatefulSet и сервисов, где клиент сам выбирает',
                    'sessionAffinity: ClientIP — «липкие» сессии: один клиент → один под',
                    'sessionAffinity: None (по умолчанию) — каждый запрос может уйти на любой под',
                    'Sticky-сессии — компромисс, если приложение не умеет stateless. Лучше — вынести сессию в Redis',
                  ],
                },
                {
                  type: 'p',
                  text: 'clusterIP: None убирает виртуальный IP: kube-proxy не программирует DNAT, а CoreDNS отдаёт A-записи на каждый готовый под. Балансировка переходит к клиенту — и это не регресс, а требование протоколов с состоянием: gRPC-клиент сам держит по соединению на под, Cassandra/etcd-драйвер знает топологию, StatefulSet получает стабильные имена postgres-0.postgres-headless. Побочный эффект: L4-балансировщика нет, поэтому «headless для равномерной нагрузки» — ошибка, для этого нужен обычный ClusterIP.',
                },
                {
                  type: 'code',
                  caption: 'publishNotReadyAddresses и SRV для bootstrap',
                  lang: 'yaml',
                  code: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: postgres-headless\nspec:\n  clusterIP: None\n  publishNotReadyAddresses: true    # поды видят друг друга до Ready\n  selector:\n    app: postgres\n  ports:\n    - name: postgres\n      port: 5432\n---\n# Проверка изнутри кластера:\n#   dig +short A postgres-0.postgres-headless.production.svc.cluster.local\n#   dig +short SRV _postgres._tcp.postgres-headless.production.svc.cluster.local\n#   -> 0 100 5432 postgres-0.postgres-headless.production.svc.cluster.local.',
                },
                {
                  type: 'list',
                  items: [
                    'publishNotReadyAddresses: true необходим при bootstrap кворума: узлы должны найти друг друга до того, как станут Ready',
                    'SRV-записи (_http._tcp.backend.default.svc.cluster.local) отдают порт и цель — на них строится discovery в gRPC-клиентах',
                    'headless работает только через selector; без него EndpointSlice создаётся вручную, иначе DNS-записей нет',
                    'имена подов резолвятся как <pod>.<serviceName>.<ns>.svc.cluster.local — только если serviceName указывает на headless Service',
                    'в headless sessionAffinity бессмысленна: клиент видит все адреса и выбирает сам',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка на практике: kubectl run netshoot --rm -it --image=nicolaka/netshoot -- sh -c "for i in 1 2 3; do curl -s http://backend:8000/hostname; done". На headless без affinity ответы чередуются, на ClientIP — один и тот же под. А за NAT/Ingress все клиенты приходят с одного IP и прилипают к одному поду — нагрузка перестаёт распределяться.',
                },
              ],
            },
            {
              id: 'k8-l12-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Вы развернули StatefulSet с 3 подами postgres. Какой тип Service нужен, чтобы приложение обращалось к конкретному поду?',
                options: [
                  { id: 'a', text: 'ClusterIP — он даст стабильный IP' },
                  { id: 'b', text: 'Headless Service (clusterIP: None)' },
                  { id: 'c', text: 'LoadBalancer' },
                  { id: 'd', text: 'NodePort' },
                ],
                correct: ['b'],
                explanation:
                  'Headless Service создаёт DNS-имена вида postgres-0.postgres-headless, postgres-1.postgres-headless — на каждый под. Только так можно обратиться к конкретной ноде кластера БД (например, к master).',
              },
            },
            {
              id: 'k8-l12-s4',
              title: 'LoadBalancer в облаке: аннотации',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Service типа LoadBalancer в облаке создаёт реальный облачный балансировщик. Через аннотации можно настроить его: internal/external, тип (NLB/ALB), SSL-сертификат, static IP.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'AWS LoadBalancer Service',
                  code: `apiVersion: v1
kind: Service
metadata:
  name: web-lb
  annotations:
    service.beta.kubernetes.io/aws-load-balancer-type: nlb
    service.beta.kubernetes.io/aws-load-balancer-scheme: internet-facing
    service.beta.kubernetes.io/aws-load-balancer-ssl-cert: arn:aws:acm:...
    service.beta.kubernetes.io/aws-load-balancer-ssl-ports: "443"
    service.beta.kubernetes.io/aws-load-balancer-cross-zone-load-balancing-enabled: "true"
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
    - name: https
      port: 443
      targetPort: 8000`,
                },
                {
                  type: 'list',
                  items: [
                    'aws-load-balancer-type: nlb (L4) / alb (L7, через Ingress)',
                    'scheme: internal (приватный) / internet-facing (публичный)',
                    'ssl-cert + ssl-ports — терминация TLS на LB',
                    'static IP — через allocation ID (Elastic IP)',
                    'В GCP — свой набор аннотаций (cloud.google.com/load-balancer-type)',
                  ],
                },
                { type: 'note', text: 'На собеседовании: «что такое internal LoadBalancer?» — «Service с аннотацией internal — публичного IP нет, только из VPC». Частый вопрос для enterprise: «внутренний сервис не должен быть доступен из интернета, но доступен из других сервисов VPC».' },
                {
                  type: 'p',
                  text: 'type: LoadBalancer — декларация «дай внешний балансировщик». Реализует её cloud-controller-manager (все in-tree провайдеры ушли в external) или отдельный контроллер: MetalLB, kube-vip, OpenStack Octavia. Пока контроллер не выделил адрес, spec существует, а status.loadBalancer.ingress пуст — отсюда вечный <pending> в bare-metal кластере без MetalLB. Диагностика начинается с вопроса «кто у меня реализует LB», а не с подбора аннотаций.',
                },
                {
                  type: 'table',
                  caption: 'Реализации и их ключевые аннотации',
                  head: ['Реализация', 'Что писать', 'Смысл'],
                  rows: [
                    ['AWS Load Balancer Controller', 'aws-load-balancer-type: external + nlb-target-type: ip', 'NLB сразу на поды: сохраняется client IP, работают NetworkPolicy'],
                    ['GCP', 'networking.gke.io/load-balancer-type: Internal', 'внутренний LB; для глобального — отдельная аннотация global access'],
                    ['Azure', 'service.beta.kubernetes.io/azure-load-balancer-internal: "true"', 'внутренний Standard LB в приватной подсети'],
                    ['MetalLB (bare-metal)', 'metallb.universe.tf/address-pool', 'L2 (ARP-ответы) или BGP-анонс из IPAddressPool'],
                    ['любая', 'spec.loadBalancerClass', 'явный выбор реализации, если в кластере их несколько'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Что смотреть, пока адрес не появился',
                  lang: 'bash',
                  code: 'kubectl get svc web-lb -w\nkubectl describe svc web-lb | sed -n \'/Events/,$p\'\nkubectl get svc web-lb -o jsonpath=\'{.status.loadBalancer.ingress[0].ip}\'\n\n# Кто обслуживает класс, если реализаций несколько\nkubectl get svc web-lb -o jsonpath=\'{.spec.loadBalancerClass}\'\nkubectl get pods -A | grep -Ei \'metallb|cloud-controller|kube-vip\'',
                },
                {
                  type: 'note',
                  text: 'Каждый LoadBalancer — отдельный облачный ресурс: в AWS это ~$16–20/мес плюс трафик, поэтому десять сервисов дают десять счетов. Наружу публикуют один Ingress или Gateway, остальные держат ClusterIP, а LoadBalancer оставляют для L4-протоколов (TCP/UDP), которые Ingress не умеет. Внутренний LB при этом доступен всей VPC, а ClusterIP — только кластеру.',
                },
              ],
            },
            {
              id: 'k8-l12-s5',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип Service и его особенность',
                pairs: [
                  { left: 'ClusterIP', right: 'Виртуальный IP внутри кластера' },
                  { left: 'Headless (clusterIP: None)', right: 'DNS на каждый под (для StatefulSet)' },
                  { left: 'NodePort', right: 'Порт на каждом узле (30000–32767)' },
                  { left: 'LoadBalancer', right: 'Публичный IP через облако' },
                ],
                explanation: 'ClusterIP — внутри. Headless — DNS на каждый под. NodePort — порт на узле. LoadBalancer — облачный LB. ExternalName — CNAME на внешний домен. На собеседовании middle: «чем Headless отличается от ClusterIP?» — «DNS на каждый под vs один виртуальный IP».',
              },
            },
          ],
        },
        {
          id: 'k8-l13',
          title: 'Ingress: единая точка входа',
          minutes: 35,
          steps: [
            {
              id: 'k8-l13-s1',
              title: 'Зачем Ingress',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'LoadBalancer на каждый сервис — дорого (10 сервисов = 10 публичных IP = 10 облачных LB). Ingress — единая точка входа: один LB + правила маршрутизации по host и path. Внутри кластера сервисы остаются ClusterIP.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Как это работает',
                  code: `Интернет
    ↓
[ Облачный LoadBalancer — 1 публичный IP ]
    ↓
[ Ingress Controller — nginx, traefik, ALB ]
    ↓ (маршрутизация по правилам)
├── api.example.com     → Service backend (ClusterIP)
├── example.com/app     → Service frontend (ClusterIP)
└── example.com/admin   → Service admin (ClusterIP)`,
                },
                { type: 'note', text: 'Ingress — это не сам контроллер, а ресурс (правила). Нужен Ingress Controller: nginx-ingress, Traefik, ALB Ingress, GCE Ingress. В managed-кластерах (EKS, GKE, AKS) — часто включён по умолчанию, но не всегда. Уточните у облака.' },
                {
                  type: 'p',
                  text: 'Ingress-объект — только декларация правил host/path → Service. Исполняет её контроллер: слушает API, рендерит конфиг (nginx.conf, Envoy xDS, правила ALB) и перезагружается. Без контроллера Ingress остаётся мёртвым YAML, а status.loadBalancer пустым. Поэтому первый шаг отладки — kubectl get ingressclass и kubectl get pods -n ingress-nginx, а уже потом чтение правил и аннотаций.',
                },
                {
                  type: 'table',
                  caption: 'Ingress и Gateway API: что изменилось',
                  head: ['Аспект', 'Ingress', 'Gateway API'],
                  rows: [
                    ['Модель', 'один объект с массивом правил', 'Gateway (инфраструктура) + HTTPRoute (маршруты): разделение ролей'],
                    ['L7-возможности', 'host/path/TLS, остальное — аннотации контроллера', 'match по header/query/method, weight-splitting, retries, timeouts — в спеке'],
                    ['Мультитенантность', 'аннотации смешивают роли команд', 'ReferenceGrant: маршрут в чужой namespace только с разрешения владельца'],
                    ['Протоколы', 'HTTP/HTTPS + vendor-расширения', 'HTTPRoute, GRPCRoute, TLSRoute, TCPRoute, UDPRoute'],
                    ['Статус', 'стабилен, но функционально заморожен', 'GA с 2023; Gateway/HTTPRoute — v1, часть фильтров experimental'],
                    ['Когда брать', 'простой вход, всё нужное есть в облаке', 'canary по весам, mTLS, мультитенантность, единый API для edge и mesh'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Тот же маршрут на Gateway API',
                  lang: 'yaml',
                  code: 'apiVersion: gateway.networking.k8s.io/v1\nkind: Gateway\nmetadata:\n  name: public\n  namespace: infra\nspec:\n  gatewayClassName: envoy\n  listeners:\n    - name: https\n      port: 443\n      protocol: HTTPS\n      tls:\n        mode: Terminate\n        certificateRefs:\n          - name: example-tls\n---\napiVersion: gateway.networking.k8s.io/v1\nkind: HTTPRoute\nmetadata:\n  name: app\n  namespace: production\nspec:\n  parentRefs:\n    - name: public\n      namespace: infra\n  hostnames: ["example.com"]\n  rules:\n    - matches:\n        - path: { type: PathPrefix, value: /api }\n      backendRefs:\n        - name: backend\n          port: 8000',
                },
                {
                  type: 'note',
                  text: 'Практика 2025–2026: новые кластеры строят на Gateway API, потому что ingress-nginx объявил о завершении поддержки (retirement в 2026). Миграция — не «переписать всё», а поднять Gateway рядом и переводить маршруты по одному: Ingress и Gateway спокойно сосуществуют, а DNS переключается последним.',
                },
              ],
            },
            {
              id: 'k8-l13-s2',
              title: 'Правила маршрутизации',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Ingress с host и path',
                  code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: main-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - example.com
      secretName: example-tls    # Secret с tls.crt и tls.key
  rules:
    - host: example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: backend
                port:
                  number: 8000
    - host: admin.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: admin
                port:
                  number: 80`,
                },
                {
                  type: 'table',
                  caption: 'pathType',
                  head: ['pathType', 'Поведение'],
                  rows: [
                    ['Prefix', '/api → /api, /api/users, /api/users/1 (по префиксу)'],
                    ['Exact', '/api → только /api, /api/users не подходит'],
                    ['ImplementationSpecific', 'Зависит от Ingress Controller (обычно regex)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'TLS через cert-manager (автоматический Let\'s Encrypt)',
                  code: `# Установить cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.16.0/cert-manager.yaml

# В Ingress — аннотация:
#   cert-manager.io/cluster-issuer: letsencrypt-prod
# cert-manager сам создаст Secret с сертификатом`,
                },
                {
                  type: 'p',
                  text: 'Ingress не задаёт порядок правил — контроллер сортирует их сам: Exact важнее Prefix, длинный Prefix важнее короткого. /api не перехватит /apiary, потому что сравнение идёт по сегментам пути, а не по подстроке. ImplementationSpecific оставлен на усмотрение контроллера: в ingress-nginx он включает regex, если включена аннотация use-regex или в path есть символы регулярок. Итоговый конфиг nginx всё равно один на весь контроллер: множество Ingress-объектов от разных команд сливаются в общий server/location, и «мой Ingress» не изолирован от соседнего.',
                },
                {
                  type: 'code',
                  caption: 'Regex, rewrite и канареечный маршрут',
                  lang: 'yaml',
                  code: 'apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: api\n  annotations:\n    nginx.ingress.kubernetes.io/use-regex: "true"\n    nginx.ingress.kubernetes.io/rewrite-target: /$2\nspec:\n  ingressClassName: nginx\n  rules:\n    - host: example.com\n      http:\n        paths:\n          - path: /api(/|$)(.*)\n            pathType: ImplementationSpecific\n            backend:\n              service: { name: backend, port: { number: 8000 } }\n---\n# Канарейка: 10% трафика на новую версию\napiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: api-canary\n  annotations:\n    nginx.ingress.kubernetes.io/canary: "true"\n    nginx.ingress.kubernetes.io/canary-weight: "10"\n    nginx.ingress.kubernetes.io/canary-by-header: "x-canary"\nspec:\n  ingressClassName: nginx\n  rules:\n    - host: example.com\n      http:\n        paths:\n          - path: /api\n            pathType: Prefix\n            backend:\n              service: { name: backend-v2, port: { number: 8000 } }',
                },
                {
                  type: 'p',
                  text: 'TLS: секрет в tls.secretName должен содержать tls.crt и tls.key; один секрет может обслуживать несколько хостов в одном Ingress. Wildcard *.example.com подходит для api.example.com, но не для a.b.example.com. cert-manager создаёт и продлевает секрет по аннотации cert-manager.io/cluster-issuer, а контроллер перечитывает секрет без рестарта — поэтому продление проходит незаметно, если клиенты доверяют полной цепочке. Для mTLS на входе нужен уже не Ingress, а mesh или Gateway с ClientTrafficPolicy.',
                },
                {
                  type: 'table',
                  caption: 'Аннотации ingress-nginx, которые нужны чаще всего',
                  head: ['Аннотация', 'Зачем'],
                  rows: [
                    ['proxy-body-size', 'по умолчанию 1m → 413 на загрузке файлов; ставят 50m'],
                    ['proxy-read-timeout / proxy-send-timeout', 'по умолчанию 60s → 504 на долгих отчётах и streaming'],
                    ['affinity / session-cookie-*', 'cookie-based sticky на L7, надёжнее ClientIP'],
                    ['canary / canary-weight / canary-by-header', 'постепенный выкат и отладка на себе'],
                    ['whitelist-source-range', 'ограничение по CIDR; за NAT бесполезно'],
                    ['backend-protocol', 'HTTPS/GRPC/GRPCS до бэкенда'],
                    ['ssl-redirect', '308 на HTTPS, включается автоматически при наличии TLS'],
                  ],
                },
              ],
            },
            {
              id: 'k8-l13-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем Ingress отличается от LoadBalancer Service?',
                options: [
                  { id: 'a', text: 'Ingress — это то же самое, просто новее' },
                  { id: 'b', text: 'Ingress — единая точка входа с маршрутизацией по host/path; LoadBalancer — публичный IP на каждый сервис' },
                  { id: 'c', text: 'Ingress работает только с HTTP/2' },
                  { id: 'd', text: 'LoadBalancer быстрее' },
                ],
                correct: ['b'],
                explanation:
                  'LoadBalancer даёт отдельный публичный IP на каждый сервис (дорого). Ingress — один LB с правилами: example.com/api → backend, example.com/ → frontend. Внутри кластера — ClusterIP.',
              },
            },
            {
              id: 'k8-l13-s4',
              title: 'Ingress Controller: какой выбрать',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Популярные Ingress Controller',
                  head: ['Controller', 'Плюсы', 'Минусы'],
                  rows: [
                    ['ingress-nginx', 'Стандарт, огромное сообщество, много аннотаций', 'Конфигурация через аннотации — иногда сложно'],
                    ['Traefik', 'Автоматический TLS, middleware, dashboard', 'Меньше примеров для сложных сценариев'],
                    ['AWS ALB Ingress', 'Нативный L7 LB в AWS, WAF, ACM', 'Только AWS, vendor lock-in'],
                    ['GCE Ingress', 'Нативный в GCP, Global LB', 'Только GCP'],
                    ['Istio Gateway', 'Часть service mesh, mTLS, traffic splitting', 'Тяжёлый, только если уже есть Istio'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'ingress-nginx — «дефолт» для self-hosted и большинства managed',
                    'Traefik — если нужен простой auto-TLS и middleware (rate limit, auth)',
                    'AWS ALB — если полностью в AWS, нужен WAF/ACM/access logs из коробки',
                    'Istio — если уже используется service mesh (canary, mTLS, observability)',
                    'На собеседовании: «какой Ingress Controller использовали?» — ingress-nginx самый частый ответ',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle DevOps: «какой Ingress Controller выбрать?» — «зависит от облака: в AWS — ALB Ingress, в GCP — GCE, для self-hosted — ingress-nginx или Traefik». «Можно ли несколько?» — «да, через ingressClassName, но обычно один».' },
                {
                  type: 'p',
                  text: 'С 1.18 контроллер объявляет себя объектом IngressClass, а Ingress выбирает его через spec.ingressClassName (старая аннотация kubernetes.io/ingress.class устарела). Один класс помечается аннотацией ingressclass.kubernetes.io/is-default-class: "true" и применяется к Ingress без класса. В кластере может жить несколько контроллеров одновременно — это штатный способ разделить «публичный» и «внутренний» вход, а не костыль. Модель исполнения у них разная: ingress-nginx — Deployment плюс Service типа LoadBalancer, он рендерит конфиг nginx и перезагружается только при изменении правил (а при смене endpoints работает динамический lua-балансировщик); AWS ALB Controller вместо этого вызывает AWS API и создаёт настоящий ALB с правилами, поэтому Ingress для него — декларация для облака, отсюда другие аннотации, IngressGroup и target-type ip вместо instance.',
                },
                {
                  type: 'code',
                  caption: 'IngressClass с параметрами',
                  lang: 'yaml',
                  code: 'apiVersion: networking.k8s.io/v1\nkind: IngressClass\nmetadata:\n  name: nginx-internal\nspec:\n  controller: k8s.io/ingress-nginx\n  parameters:                     # ссылка на CRD с настройками контроллера\n    apiGroup: k8s.example.com\n    kind: IngressParameters\n    name: internal-lb\n    scope: Cluster\n---\napiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: admin\nspec:\n  ingressClassName: nginx-internal   # явный выбор класса\n  rules:\n    - host: admin.internal.example.com\n      http:\n        paths:\n          - path: /\n            pathType: Prefix\n            backend:\n              service: { name: admin, port: { number: 80 } }',
                },
                {
                  type: 'table',
                  caption: 'Какой контроллер под какую задачу',
                  head: ['Контроллер', 'Когда выбирать', 'Ограничения'],
                  rows: [
                    ['ingress-nginx', 'self-hosted и большинство managed; огромная база аннотаций и примеров', 'retirement проекта; конфигурация через аннотации слабо типизирована'],
                    ['Traefik', 'auto-TLS через ACME, Middleware CRD, быстрый старт', 'часть функций живёт в собственных CRD (IngressRoute), а не в Ingress'],
                    ['AWS ALB / GCP GCLB', 'managed L7: WAF, ACM, Cloud Armor, access logs из коробки', 'vendor lock-in и меньшая гибкость в мелких настройках'],
                    ['Envoy Gateway / Istio', 'Gateway API, mTLS, traffic splitting, наблюдаемость', 'эксплуатационно тяжелее, нужен опыт с Envoy'],
                    ['Kong / HAProxy / Contour', 'нужны API-gateway-функции: rate limit, auth, plugins', 'свой диалект CRD, переносимость ниже'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: «что будет, если в кластере два контроллера, а Ingress без ingressClassName?» — «сработает тот, чей класс помечен default; если default нет, Ingress проигнорируют все, и статус останется без address». Проверка: kubectl get ingressclass -o wide и kubectl describe ingress <name> | tail.',
                },
              ],
            },
            {
              id: 'k8-l13-s5',
              title: 'Проверь себя: pathType',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте pathType и его поведение',
                pairs: [
                  { left: 'Prefix', right: '/api → /api, /api/users, /api/users/1' },
                  { left: 'Exact', right: '/api → только /api, /api/users не подходит' },
                  { left: 'ImplementationSpecific', right: 'Зависит от Ingress Controller' },
                  { left: 'TLS в Ingress', right: 'Секция tls с secretName' },
                ],
                explanation: 'Prefix — по префиксу. Exact — точное совпадение. ImplementationSpecific — на усмотрение контроллера (regex). TLS — секция tls с secretName (Secret с tls.crt/tls.key). На собеседовании middle: «что такое pathType?» — это ответ.',
              },
            },
          ],
        },
        {
          id: 'k8-l14',
          title: 'NetworkPolicy: изоляция трафика',
          minutes: 30,
          steps: [
            {
              id: 'k8-l14-s1',
              title: 'Зачем NetworkPolicy',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'По умолчанию в Kubernetes все поды видят друг друга: любой под может обратиться к любому. Это удобно для разработки, но опасно в проде: скомпрометированный фронтенд получит доступ к БД, Kafka, внутренним API. NetworkPolicy — правила фаервола на уровне подов.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Default deny all — блокируем всё',
                  code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: production
spec:
  podSelector: {}         # все поды в namespace
  policyTypes:
    - Ingress
    - Egress`,
                },
                { type: 'note', text: 'default-deny-all — первое, что настраивают в проде. Потом открывают доступ по одному: «frontend → backend на порт 8000», «backend → БД на 5432». Иначе любой под может сканировать сеть кластера.' },
                {
                  type: 'p',
                  text: 'В NetworkPolicy нет действия deny. Политика включает изоляцию: как только под попал в podSelector хотя бы одной политики с policyTypes: [Ingress], весь входящий трафик к нему запрещается, кроме явно перечисленного в ingress[]. Если политик нет — под не изолирован и принимает всех. Правила складываются по ИЛИ: две политики, каждая разрешает свой источник, в сумме разрешают оба. Отсюда единственная рабочая практика: сначала default-deny на namespace, затем аддитивные разрешения по одному.',
                },
                {
                  type: 'list',
                  items: [
                    'Ingress-правило применяется на интерфейсе пода-получателя уже после DNAT: источником выступает IP пода, а не ClusterIP',
                    'Egress-правило применяется на интерфейсе пода-отправителя: DNS и внешние API нужно открывать явно',
                    'kubelet-пробы приходят с IP узла и в podSelector не попадают — при default-deny добавляйте ipBlock узлов или переходите на exec-пробы',
                    'Удаление одной политики может открыть больше, чем ожидалось: политики не «вычитаются», они только складываются',
                    'Одной политикой нельзя запретить трафик между двумя чужими namespace — политика живёт в namespace и селектит только его поды',
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Где именно решается судьба пакета',
                  code: 'graph LR\n  SRC["Pod frontend"] -->|":8000 → ClusterIP"| DNAT["DNAT на узле"]\n  DNAT --> VETH["veth пода backend"]\n  VETH --> Q1{"есть политика<br/>с его labels?"}\n  Q1 -->|"нет"| PASS["пропущено: под не изолирован"]\n  Q1 -->|"да"| Q2{"источник и порт<br/>есть в ingress[]?"}\n  Q2 -->|"да"| OK["разрешено"]\n  Q2 -->|"нет"| DROP["отброшено<br/>клиент видит timeout"]\n  style OK fill:#c8e6c9\n  style DROP fill:#ffcdd2',
                },
                {
                  type: 'note',
                  text: 'Применяет политики CNI, а не kubelet. Calico (iptables/eBPF), Cilium (eBPF, L7), Antrea (OVS), AWS VPC CNI (network policy agent, IPv4) поддерживают; Flannel — нет: объекты создаются, kubectl всё показывает, трафик идёт. Это самая частая причина «политика есть, а толку нет». Второй по частоте случай — таймаут вместо connection refused: refused значит пакет дошёл до пода, timeout — его отбросили по пути.',
                },
              ],
            },
            {
              id: 'k8-l14-s2',
              title: 'Разрешаем конкретный трафик',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Backend принимает только от frontend',
                  code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-allow-frontend
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 8000`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Backend сам ходит только в БД',
                  code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-egress-db
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - protocol: TCP
          port: 5432
    - to:
        - namespaceSelector:
            matchLabels:
              name: kube-system   # DNS
      ports:
        - protocol: UDP
          port: 53`,
                },
                {
                  type: 'list',
                  items: [
                    'podSelector — какие поды применяют правило',
                    'from / to — откуда / куда разрешено',
                    'podSelector внутри from — поды в том же namespace',
                    'namespaceSelector — поды в namespace с меткой',
                    'ipBlock — CIDR (внешние адреса)',
                    'Если X egress не открыт, а default-deny egress включён — под не сможет обратиться к DNS (kube-system) и сломается',
                  ],
                },
                {
                  type: 'p',
                  text: 'from[] — массив. Внутри одного элемента все селекторы объединяются по И, между элементами — по ИЛИ. То есть {namespaceSelector: prod, podSelector: monitoring} означает «поды monitoring в namespace prod», а два отдельных элемента — «все поды в prod ИЛИ все поды monitoring в любом namespace». На этой разнице ломается большинство правил: мониторинг «не видит» метрики именно потому, что селекторы случайно оказались в одном элементе. Оба селектора — полноценные LabelSelector с matchExpressions (In, NotIn, Exists), а не только matchLabels.',
                },
                {
                  type: 'code',
                  caption: 'Точные селекторы, ipBlock с except и диапазон портов',
                  lang: 'yaml',
                  code: 'apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: backend-ingress\n  namespace: production\nspec:\n  podSelector:\n    matchLabels:\n      app: backend\n  policyTypes: [Ingress]\n  ingress:\n    # AND: поды prometheus ИМЕННО в namespace monitoring\n    - from:\n        - namespaceSelector:\n            matchLabels:\n              kubernetes.io/metadata.name: monitoring\n          podSelector:\n            matchLabels:\n              app.kubernetes.io/name: prometheus\n      ports:\n        - protocol: TCP\n          port: 9090\n    # OR: любой адрес из CIDR, кроме одной подсети\n    - from:\n        - ipBlock:\n            cidr: 10.20.0.0/16\n            except: ["10.20.5.0/24"]\n      ports:\n        - protocol: TCP\n          port: 9100\n    # диапазон портов (endPort, 1.25+)\n    - from:\n        - podSelector:\n            matchExpressions:\n              - { key: tier, operator: In, values: [batch] }\n      ports:\n        - protocol: TCP\n          port: 9000\n          endPort: 9100',
                },
                {
                  type: 'p',
                  text: 'Ловушка policyTypes: если поле не указано, а секция egress есть, API выставит [Ingress, Egress] — то есть добавление egress-правила неожиданно изолирует ещё и входящий трафик. Всегда пишите policyTypes явно. Второе: порты лучше задавать числами — именованные порты формально допустимы, но поддерживаются CNI по-разному, а endPort работает только с числовым port.',
                },
                {
                  type: 'note',
                  text: 'DNS при default-deny egress: разрешайте оба протокола до kube-system, иначе часть резолверов уйдёт по TCP и «половина запросов» будет падать: to: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: kube-system}}}], ports: [{protocol: UDP, port: 53}, {protocol: TCP, port: 53}]. Метка kubernetes.io/metadata.name ставится на namespace автоматически с 1.21 — свои метки для этого не нужны. Порядок внедрения: default-deny-all → allow-dns → по одному правилу с тестом после каждого.',
                },
              ],
            },
            {
              id: 'k8-l14-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что нужно для работы NetworkPolicy в кластере?',
                options: [
                  { id: 'a', text: 'CNI-плагин с поддержкой NetworkPolicy: Calico, Cilium, Weave' },
                  { id: 'b', text: 'Ingress Controller' },
                  { id: 'c', text: 'Правила применены через kubectl apply' },
                  { id: 'd', text: 'Разрешить DNS в egress, если включён default-deny egress' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'NetworkPolicy работает только с CNI, который её поддерживает (Calico, Cilium, Antrea). Flannel, например, не поддерживает — правила будут проигнорированы. Плюс, при default-deny egress не забудьте разрешить DNS (UDP 53).',
              },
            },
            {
              id: 'k8-l14-s4',
              title: 'Визуализация: кто куда может ходить',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'После настройки NetworkPolicy полезно визуализировать граф разрешённых связей: кто с кем может общаться. Это помогает найти «забытые» правила (например, frontend → kafka, которого не должно быть) и понять, почему что-то не работает.' },
                {
                  type: 'mermaid',
                  caption: 'Граф NetworkPolicy: кто куда может',
                  code: `graph LR
                    Inet["Internet"] -->|"ingress :443"| Ing["Ingress"]
                    Ing -->|":8000"| FE["Frontend"]
                    Ing -->|":8000"| BE["Backend"]
                    FE -->|":8000"| BE
                    BE -->|":5432"| DB[("PostgreSQL")]
                    BE -->|":6379"| Redis[("Redis")]
                    BE -->|":53<br/>(DNS)"| DNS["CoreDNS"]
                    style BE fill:#c8e6c9
                    style DB fill:#c8e6c9
                    style Redis fill:#c8e6c9`,
                },
                {
                  type: 'list',
                  items: [
                    'Инструменты визуализации: Cilium Hubble, Calico Observability',
                    'Cilium Hubble — «граф сервисов» в реальном времени (eBPF)',
                    'kubectl get networkpolicy -o yaml — прочитать правила',
                    'kubectl describe networkpolicy <name> — человекочитаемо',
                    'Для отладки — запустить временный под в namespace и проверить связь (kubectl run test --rm -it --image=nicolaka/netshoot)',
                  ],
                },
                { type: 'note', text: 'На собеседовании senior: «как отладить NetworkPolicy?» — «запустить netshoot-под в namespace, проверить nslookup/curl/telnet до целевого пода». «Почему не работает?» — «Flannel не поддерживает NetworkPolicy; правила применяются, но игнорируются». Это классическая ловушка.' },
                {
                  type: 'p',
                  text: 'Стандартная NetworkPolicy работает на L3/L4: IP, порт, протокол. Если нужно «GET /admin только из подсети» или «исходящие только на api.stripe.com», нужен CNI с L7: CiliumNetworkPolicy (HTTP-правила, toFQDNs по DNS-именам), Calico GlobalNetworkPolicy и DNS-based policy. Это осознанный trade-off: правила перестают быть переносимыми между CNI, но именно они закрывают эксфильтрацию данных, которую L4-политика пропускает.',
                },
                {
                  type: 'code',
                  caption: 'L7-политика Cilium: только GET к /api',
                  lang: 'yaml',
                  code: 'apiVersion: cilium.io/v2\nkind: CiliumNetworkPolicy\nmetadata:\n  name: backend-allow-get\nspec:\n  endpointSelector:\n    matchLabels:\n      app: backend\n  ingress:\n    - fromEndpoints:\n        - matchLabels:\n            app: frontend\n      toPorts:\n        - ports:\n            - port: "8000"\n              protocol: TCP\n          rules:\n            http:\n              - method: GET\n                path: "/api/.*"\n  egress:\n    - toFQDNs:\n        - matchPattern: "*.stripe.com"\n      toPorts:\n        - ports:\n            - port: "443"\n              protocol: TCP',
                },
                {
                  type: 'code',
                  caption: 'Наблюдаемость: кто реально ходит',
                  lang: 'bash',
                  code: 'cilium hubble enable --ui\nhubble observe --namespace production --verdict DROPPED\nhubble observe --pod production/backend --follow --last 50\n\n# Calico: разрешённые/запрещённые соединения\ncalicoctl get networkpolicy -n production -o wide\nkubectl get globalnetworkpolicy.projectcalico.org\n\n# Проверка «политика вообще применяется» без чтения кода CNI\nkubectl run np-test --rm -it -n production --image=nicolaka/netshoot -- \\\n  sh -c \'nc -zv -w3 backend 8000; echo exit=$?\'',
                },
                {
                  type: 'table',
                  caption: 'CNI и поддержка политик',
                  head: ['CNI', 'Dataplane', 'NetworkPolicy', 'Особенности'],
                  rows: [
                    ['Calico', 'iptables или eBPF', 'да', 'GlobalNetworkPolicy, host endpoints, DNS policy, WireGuard'],
                    ['Cilium', 'eBPF', 'да', 'L7 HTTP/DNS/Kafka, Hubble, egress по FQDN, DSR'],
                    ['Antrea', 'OVS', 'да', 'L7 через ANP, поддержка Windows-узлов'],
                    ['AWS VPC CNI', 'ENI + iptables/eBPF', 'да (network policy agent)', 'IPv4-кластеры; иначе правила игнорируются'],
                    ['Flannel', 'VXLAN/host-gw', 'нет', 'объекты создаются, трафик не фильтруется'],
                    ['kind/kindnet', '—', 'ограниченно', 'для лабораторных достаточно, для прода — нет'],
                  ],
                },
              ],
            },
            {
              id: 'k8-l14-s5',
              title: 'Проверь себя: отладка',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его назначение',
                pairs: [
                  { left: 'kubectl describe networkpolicy', right: 'Человекочитаемые правила' },
                  { left: 'Cilium Hubble', right: 'Граф сервисов в реальном времени' },
                  { left: 'netshoot-под', right: 'Отладка связи изнутри namespace' },
                  { left: 'Flannel CNI', right: 'Не поддерживает NetworkPolicy' },
                ],
                explanation: 'describe — читать правила. Hubble — визуализация. netshoot — отладка. Flannel — «не поддерживает»: частая причина «правила есть, но не работают». На собеседовании middle: «почему NetworkPolicy не работает?» — «проверьте CNI».',
              },
            },
          ],
        },
        {
          id: 'k8-l15',
          title: 'DNS и Service Discovery',
          minutes: 25,
          steps: [
            {
              id: 'k8-l15-s1',
              title: 'Как поды находят друг друга',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Kubernetes запускает CoreDNS — внутренний DNS-сервер. Каждый Service получает DNS-имя. Поды обращаются друг к другу по этим именам, не по IP: бэкенд ищет `postgres`, а не `10.96.45.12`. Это делает инфраструктуру переносимой: IP меняются при пересоздании, DNS-имена — нет.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Форматы DNS',
                  code: `Сервис в том же namespace:
  backend                      → ClusterIP сервиса backend
  backend.default              → в namespace default

Полный FQDN:
  backend.default.svc.cluster.local

Порт (если Service имеет name: http):
  http://backend:8000
  http://backend.default.svc.cluster.local:8000

Headless (на каждый под):
  postgres-0.postgres-headless
  postgres-1.postgres-headless`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Диагностика DNS',
                  code: `# Изнутри пода
kubectl exec -it myapp -- nslookup backend
kubectl exec -it myapp -- nslookup backend.default.svc.cluster.local
kubectl exec -it myapp -- getent hosts backend

# Если nslookup недоступен (distroless), запустить временный под:
kubectl run -it --rm --image=alpine -- sh
apk add bind-tools
nslookup backend`,
                },
                {
                  type: 'p',
                  text: 'kubelet пишет в каждый под /etc/resolv.conf по шаблону dnsPolicy. ClusterFirst (по умолчанию) даёт nameserver = ClusterIP CoreDNS и search-домены <ns>.svc.cluster.local, svc.cluster.local, cluster.local с options ndots:5. ndots значит: если в имени меньше пяти точек, glibc сначала пробует его как относительное, перебирая search-домены, и только потом как абсолютное. Отсюда backend из чужого namespace не резолвится (пробуются backend.<свой-ns>.svc... и NXDOMAIN), а внешнее api.stripe.com (две точки) сначала получает три попытки NXDOMAIN по search-доменам, прежде чем уйти на upstream.',
                },
                {
                  type: 'code',
                  caption: 'resolv.conf внутри пода и допустимые формы имён',
                  lang: 'text',
                  code: 'nameserver 10.96.0.10\nsearch production.svc.cluster.local svc.cluster.local cluster.local\noptions ndots:5\n\nbackend                                  # только свой namespace\nbackend.production                       # из любого namespace\nbackend.production.svc                   # то же, короче\nbackend.production.svc.cluster.local.    # FQDN с точкой: без перебора search\n10-0-5-17.production.pod.cluster.local   # A-запись по IP пода\npostgres-0.postgres-headless.production.svc.cluster.local  # стабильное имя пода',
                },
                {
                  type: 'code',
                  caption: 'ndots: убираем лишние NXDOMAIN и задержку',
                  lang: 'yaml',
                  code: 'spec:\n  dnsPolicy: ClusterFirst\n  dnsConfig:\n    options:\n      - name: ndots\n        value: "2"\n      - name: edns0\n  containers:\n    - name: app\n      image: myapp:1.4.2',
                },
                {
                  type: 'note',
                  text: 'Полный FQDN с точкой на конце — правильный способ обращаться к внешним именам из шаблонов и конфигов: он отключает перебор search-доменов. Второй по важности пункт: hostNetwork: true без dnsPolicy: ClusterFirstWithHostNet лишает под кластерного DNS (он получает resolv.conf узла), и «сервис не находится» относится к DaemonSet-подам CNI и мониторинга чаще, чем к приложению.',
                },
              ],
            },
            {
              id: 'k8-l15-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какое полное DNS-имя (FQDN) у сервиса `backend` в namespace `production`?',
                accepted: [
                  'backend.production.svc.cluster.local',
                  'backend.production.svc.cluster.local.',
                ],
                placeholder: 'полное имя',
                hint: 'формат: <service>.<namespace>.svc.cluster.local',
                explanation:
                  'backend.production.svc.cluster.local. Внутри того же namespace достаточно короткого имени backend (или backend.production). FQDN нужен, когда обращаетесь из другого namespace.',
              },
            },
            {
              id: 'k8-l15-s3',
              title: 'CoreDNS: как работает',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'CoreDNS — это DNS-сервер, который работает как Deployment в namespace `kube-system` и смотрит за изменениями Service/Endpoint. Когда создаётся Service — CoreDNS автоматически добавляет DNS-запись. Когда Service удаляется — запись исчезает.' },
                {
                  type: 'mermaid',
                  caption: 'Путь DNS-запроса внутри кластера',
                  code: `sequenceDiagram
                    participant Pod as Под
                    participant DNS as CoreDNS
                    participant API as kube-apiserver

                    Pod->>DNS: nslookup backend
                    DNS->>DNS: ищет в зоне cluster.local
                    DNS-->>Pod: 10.96.45.12 (ClusterIP)
                    Pod->>API: curl http://backend:8000
                    Note over Pod,API: kube-proxy на узле<br/>знает ClusterIP → Pod IP`,
                },
                {
                  type: 'list',
                  items: [
                    'CoreDNS — Deployment в kube-system (обычно 2 реплики)',
                    'Зона `cluster.local` — внутренняя зона кластера',
                    'Запись создаётся автоматически при создании Service',
                    'Headless Service → несколько A-записей (по одной на под)',
                    'Если CoreDNS упал — поды не могут резолвить имена, но TCP к известному IP работает',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «что будет, если CoreDNS упадёт?» — «поды не смогут резолвить имена сервисов (nslookup не работает), но прямые IP-соединения продолжат работать; новые поды не смогут подключиться к сервисам по имени». «Что делать?» — «проверить CoreDNS, перезапустить, посмотреть логи».' },
                {
                  type: 'p',
                  text: 'CoreDNS — это набор плагинов, порядок которых задан Corefile в ConfigMap kube-system/coredns. Плагин kubernetes и есть «DNS кластера»: он смотрит API и отдаёт A/AAAA/SRV/PTR для Service и Pod. Плагин forward . /etc/resolv.conf отвечает за внешние имена — и именно он ломается, когда upstream узла недоступен или egress-DNS закрыт NetworkPolicy. Понимание Corefile объясняет почти все «DNS не работает»: кластерные имена идут в kubernetes, внешние — в forward, и диагностика у них разная.',
                },
                {
                  type: 'code',
                  caption: 'Corefile: что за что отвечает',
                  lang: 'text',
                  code: '.:53 {\n    errors\n    health { lameduck 5s }\n    ready\n    kubernetes cluster.local in-addr.arpa ip6.arpa {\n        pods insecure\n        fallthrough in-addr.arpa ip6.arpa\n    }\n    prometheus :9153\n    forward . /etc/resolv.conf\n    cache 30\n    loop\n    reload\n    loadbalance\n}',
                },
                {
                  type: 'list',
                  items: [
                    'cache 30 — TTL ответов: маленький TTL даёт больше запросов, большой задерживает появление новых Service',
                    'loadbalance — случайный порядок A-записей; без него клиент всегда берёт первый адрес',
                    'loop — защита от петли «CoreDNS форвардит сам себе», из-за которой под уходит в CrashLoopBackOff с plugin/loop',
                    'ready и health — пробы пода; без них rollout контроллера может «залипнуть»',
                    'pods insecure — PTR-записи для подов; в больших кластерах их отключают ради памяти',
                  ],
                },
                {
                  type: 'note',
                  text: 'NodeLocal DNSCache — DaemonSet на каждом узле, слушает 169.254.20.10, кэширует ответы и переправляет в CoreDNS: нет лишнего хопа на каждый запрос, меньше нагрузка на kube-dns, устойчивость к падению одной реплики. Для 5000+ подов он нужен раньше, чем заканчивается CPU. Диагностика в одну строку: kubectl run dns --rm -it --image=nicolaka/netshoot -- dig backend.production.svc.cluster.local @10.96.0.10.',
                },
              ],
            },
            {
              id: 'k8-l15-s4',
              title: 'Проверь себя: проблемы DNS',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие причины могут быть у «DNS не работает в поде»?',
                options: [
                  { id: 'a', text: 'CoreDNS не запущен или в CrashLoop' },
                  { id: 'b', text: 'NetworkPolicy блокирует egress на UDP 53' },
                  { id: 'c', text: 'У пода не указан dnsPolicy' },
                  { id: 'd', text: 'resolv.conf с неверным nameserver' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'DNS может не работать из-за CoreDNS (a), NetworkPolicy на UDP 53 (b) или неправильного resolv.conf (d). `dnsPolicy` по умолчанию `ClusterFirst` — специально не указывать не нужно (c).',
              },
            },
            {
              id: 'k8-l15-s5',
              title: 'Проверь себя: dnsPolicy',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте dnsPolicy и его поведение',
                pairs: [
                  { left: 'ClusterFirst (по умолчанию)', right: 'Сначала CoreDNS, потом upstream' },
                  { left: 'Default', right: 'DNS узла (как у хоста)' },
                  { left: 'None', right: 'Свой nameserver через dnsConfig' },
                  { left: 'ClusterFirstWithHostNet', right: 'Для hostNetwork подов: сначала CoreDNS' },
                ],
                explanation:
                  'ClusterFirst — стандарт. Default — DNS узла (для hostNetwork). None — свой DNS. ClusterFirstWithHostNet — для hostNetwork подов, чтобы они видели CoreDNS. На собеседовании middle: «какой dnsPolicy по умолчанию?» — ClusterFirst.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — Хранилища (было k8-m6)
    // ─────────────────────────────────────────────
    {
      id: 'k8-a-m2',
      title: 'Хранилища: PV, PVC, StorageClass',
      lessons: [
        {
          id: 'k8-l16',
          title: 'Volumes и PersistentVolume',
          minutes: 30,
          steps: [
            {
              id: 'k8-l16-s1',
              title: 'Эфемерные volumes: когда их мало',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Типы volumes в поде',
                  code: `volumes:
  # emptyDir — временное хранилище, умирает с подом
  - name: cache
    emptyDir: {}

  # hostPath — каталог на узле (для DaemonSet)
  - name: proc
    hostPath:
      path: /proc

  # configMap — конфиг как файлы
  - name: config
    configMap:
      name: app-config

  # secret — секреты как файлы
  - name: tls
    secret:
      secretName: my-tls

  # persistentVolumeClaim — постоянное хранилище
  - name: data
    persistentVolumeClaim:
      claimName: my-pvc`,
                },
                { type: 'p', text: 'emptyDir, configMap, secret — эфемерные: умирают вместе с подом. Для БД, загрузок, кэша между перезапусками нужны PersistentVolume (PV) — постоянные диски, которые переживают под.' },
                { type: 'note', text: 'PV — кластерный ресурс, как узел или namespace. Он живёт независимо от подов. PVC (PersistentVolumeClaim) — «заявка» от пода на PV. Под создаёт PVC, Kubernetes находит подходящий PV и связывает их (binding).' },
                {
                  type: 'p',
                  text: 'Для эфемерных томов важнее не тип, а жизненный цикл. emptyDir живёт, пока жив под: перезапуск контейнера данные сохраняет, удаление или пересоздание пода — уничтожает. По умолчанию это диск узла; medium: Memory даёт tmpfs (быстро, но считается в memory limit пода), sizeLimit ограничивает объём, и при переполнении kubelet начинает eviction. Projected volume собирает в один каталог несколько источников: токен ServiceAccount, ConfigMap, Secret, downwardAPI — именно так монтируется современный короткоживущий токен.',
                },
                {
                  type: 'code',
                  caption: 'emptyDir в памяти, projected и generic ephemeral volume',
                  lang: 'yaml',
                  code: 'volumes:\n  - name: cache\n    emptyDir:\n      medium: Memory\n      sizeLimit: 256Mi\n  - name: creds\n    projected:\n      sources:\n        - serviceAccountToken:\n            path: token\n            audience: my-api\n            expirationSeconds: 600\n        - configMap:\n            name: app-config\n            items:\n              - { key: config.yaml, path: cfg/config.yaml }\n        - downwardAPI:\n            items:\n              - path: labels\n                fieldRef: { fieldPath: metadata.labels }\n  - name: scratch\n    ephemeral:\n      volumeClaimTemplate:\n        spec:\n          accessModes: [ReadWriteOnce]\n          storageClassName: fast-ssd\n          resources:\n            requests: { storage: 5Gi }',
                },
                {
                  type: 'p',
                  text: 'generic ephemeral volume (1.23 GA) создаёт PVC вместе с подом и удаляет вместе с ним — удобно, когда кэшу нужен диск быстрее или больше node-локального. CSI ephemeral inline (csi: driver/volumeAttributes) обходится вообще без PVC: драйвер монтирует «секрет» напрямую, так работают secrets-store-csi-driver и FUSE-хранилища. Обратная сторона эфемерности: данные нельзя пережить пересоздание пода, поэтому для БД эти типы не годятся.',
                },
                {
                  type: 'table',
                  caption: 'Подводные камни, которые ломают прод',
                  head: ['Ситуация', 'Что происходит'],
                  rows: [
                    ['обновили ConfigMap', 'файл в поде обновится через ~минуту (kubelet sync), но процесс не перезапустится — нужен rollout по checksum-аннотации'],
                    ['subPath из ConfigMap', 'обновления не доезжают вообще: subPath фиксирует файл до пересоздания пода'],
                    ['hostPath', 'данные и права узла; PSA Baseline и Restricted его запрещают'],
                    ['emptyDir без sizeLimit', 'под может забить диск узла и получить DiskPressure с eviction соседей'],
                    ['Secret в env вместо volume', 'значение видно в /proc/1/environ и в kubectl describe; замена требует рестарта'],
                  ],
                },
              ],
            },
            {
              id: 'k8-l16-s2',
              title: 'PV и PVC: bind',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'PV (админ создаёт вручную) и PVC (пользователь)',
                  code: `apiVersion: v1
kind: PersistentVolume
metadata:
  name: my-pv
spec:
  capacity:
    storage: 10Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual     # должен совпадать с PVC
  hostPath:                    # для локального теста; в облаке — EBS/GCE PD
    path: /mnt/data
    type: DirectoryOrCreate
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: my-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi            # ≤ 10Gi в PV
  storageClassName: manual    # должен совпадать с PV`,
                },
                {
                  type: 'table',
                  caption: 'Access modes',
                  head: ['Режим', 'Смысл', 'Типичный бэкенд'],
                  rows: [
                    ['ReadWriteOnce (RWO)', 'Один узел читает и пишет', 'EBS, GCE PD, локальный диск'],
                    ['ReadOnlyMany (ROX)', 'Много узлов читают', 'NFS, CephFS, EFS'],
                    ['ReadWriteMany (RWX)', 'Много узлов читают и пишут', 'NFS, CephFS, EFS'],
                    ['ReadWriteOncePod (RWOP)', 'Один под читает и пишет (1.22+)', 'Блочные диски'],
                  ],
                },
                { type: 'note', text: 'RWO — самый частый случай (диски в облаке). Если БД в StatefulSet на 3 ноды, каждая нода получает свой RWO-диск. RWX нужен для shared-хранилищ (например, для ML-данных или статики на нескольких подах).' },
                {
                  type: 'p',
                  text: 'Binding — работа kube-controller-manager (PersistentVolumeController), а не планировщика. Для PVC он фильтрует PV по storageClassName (пустая строка означает «только статические PV без класса»), по включению accessModes, capacity ≥ requests.storage, volumeMode, selector и статусу Available. Найденный PV получает claimRef, PVC — spec.volumeName, оба переходят в Bound. Если подходящего PV нет и класс не задан, PVC висит в Pending с событием «no persistent volumes available for this claim and no storage class is set».',
                },
                {
                  type: 'code',
                  caption: 'Локальный PV с nodeAffinity и PVC с selector',
                  lang: 'yaml',
                  code: 'apiVersion: v1\nkind: PersistentVolume\nmetadata:\n  name: local-ssd-01\n  labels: { tier: ssd }\nspec:\n  capacity: { storage: 100Gi }\n  accessModes: [ReadWriteOnce]\n  volumeMode: Filesystem\n  storageClassName: local-ssd\n  persistentVolumeReclaimPolicy: Retain\n  local:\n    path: /mnt/disks/ssd01\n  nodeAffinity:\n    required:\n      nodeSelectorTerms:\n        - matchExpressions:\n            - { key: kubernetes.io/hostname, operator: In, values: [node-1] }\n  mountOptions: [noatime]\n---\napiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: photos\nspec:\n  accessModes: [ReadWriteOnce]\n  storageClassName: local-ssd\n  selector:\n    matchLabels: { tier: ssd }     # иначе может достаться чужой PV\n  resources:\n    requests: { storage: 50Gi }',
                },
                {
                  type: 'list',
                  items: [
                    'accessModes — заявка, а не гарантия: RWO значит «один узел», а не «один под»; два пода на одном узле спокойно смонтируют один RWO-диск',
                    'ReadWriteOncePod (RWOP, 1.29 GA) — реальная гарантия одного пода, но поддерживается не всеми CSI-драйверами',
                    'volumeMode: Block отдаёт «сырой» блочный девайс под LVM или БД: монтируется как /dev/xvdX, файловой системы нет',
                    'local PV — самый быстрый вариант (NVMe на узле), но привязывает под к узлу: nodeAffinity в PV обязательна',
                    'storageClassName: "" отключает динамику и оставляет только ручные PV; отсутствие поля, наоборот, включает default-класс',
                    'capacity PV больше запроса — норма: PVC получит весь PV, «отрезать» лишнее нельзя',
                  ],
                },
                {
                  type: 'note',
                  text: 'Отладка: kubectl get pv,pvc -o wide; kubectl describe pvc photos | tail -20 покажет причину Pending. Быстрый обзор: kubectl get pv -o custom-columns=NAME:.metadata.name,CLASS:.spec.storageClassName,CAP:.spec.capacity.storage,STATUS:.status.phase,CLAIM:.spec.claimRef.name. Если PVC Pending, а PV Available — почти всегда не совпал storageClassName (частая ошибка: класс есть в PVC, но пуст в PV).',
                },
              ],
            },
            {
              id: 'k8-l16-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В чём разница между PV и PVC?',
                options: [
                  { id: 'a', text: 'PV — для БД, PVC — для статики' },
                  { id: 'b', text: 'PV — ресурс кластера (создаёт админ); PVC — заявка от пользователя/пода на PV' },
                  { id: 'c', text: 'Это одно и то же' },
                  { id: 'd', text: 'PVC работает только в облаке' },
                ],
                correct: ['b'],
                explanation:
                  'PV — «диск» в кластере, PVC — «мне нужен диск такого размера». Kubernetes находит подходящий PV и связывает их. С динамическим выделением PV создаётся автоматически по StorageClass.',
              },
            },
            {
              id: 'k8-l16-s4',
              title: 'reclaimPolicy: что будет с диском при удалении PVC',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Reclaim policy определяет судьбу PV (и физического диска) после удаления PVC. Это критично: Retain = «не удаляй данные», Delete = «удали вместе с PVC».' },
                {
                  type: 'table',
                  caption: 'reclaimPolicy',
                  head: ['Политика', 'Что делает', 'Когда'],
                  rows: [
                    ['Retain', 'PV остаётся, но status = Released; данные сохраняются; админ разбирается вручную', 'Прод-БД, любые важные данные'],
                    ['Delete', 'PV и физический диск удаляются', 'Временные диски, dev'],
                    ['Recycle', 'Устарело (deprecated) — был «rm -rf» внутри PV', 'Не использовать'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'PV в статусе Released — что делать',
                  code: `# PVC удалён, PV остался в Released
kubectl get pv
# NAME    CAPACITY   STATUS     CLAIM
# my-pv   10Gi       Released   default/my-pvc

# Вариант 1: переиспользовать PV для нового PVC
kubectl patch pv my-pv -p '{"spec":{"claimRef":null}}'
# теперь PV = Available, новый PVC может его взять

# Вариант 2: удалить PV, если данные не нужны
kubectl delete pv my-pv`,
                },
                { type: 'note', text: 'На собеседовании middle: «что произойдёт с PV после удаления PVC?» — «зависит от reclaimPolicy: Retain — PV в Released, данные целы; Delete — PV и диск удалены». «Как переиспользовать PV?» — «убрать claimRef, статус станет Available». Это критично для БД.' },
                {
                  type: 'p',
                  text: 'Retain: после удаления PVC том переходит в Released — данные целы, но PV больше никому не отдаётся автоматически, потому что claimRef сохранён (защита от того, чтобы новый PVC получил чужие данные). Delete: provisioner удаляет облачный диск; для hostPath и local PV удаление PV каталог не очищает. Recycle удалён из API. Разница между «PV освобождён» и «данные удалены» — это и есть суть политики.',
                },
                {
                  type: 'table',
                  caption: 'Что означают фазы PV',
                  head: ['Фаза', 'Что значит', 'Что делать'],
                  rows: [
                    ['Available', 'свободен, ждёт PVC', 'ничего, это нормальное состояние'],
                    ['Bound', 'связан с PVC', 'используется, удалять нельзя'],
                    ['Released', 'PVC удалён при reclaimPolicy: Retain', 'снять claimRef или удалить PV'],
                    ['Failed', 'автоматическое освобождение не удалось', 'смотреть события provisioner, чистить вручную'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Переиспользовать Released-PV',
                  lang: 'bash',
                  code: '# 1. Проверить, что данные сняты бэкапом\nkubectl get pv my-pv -o jsonpath=\'{.spec.claimRef}\'\n\n# 2. Снять claimRef — PV станет Available\nkubectl patch pv my-pv --type=json -p \\\n  \'[{"op":"remove","path":"/spec/claimRef"}]\'\n\n# 3. Привязать «по имени» к новому PVC\nkubectl patch pv my-pv -p \\\n  \'{"spec":{"claimRef":{"name":"new-pvc","namespace":"production"}}}\'\n\n# 4. Поменять политику на будущее\nkubectl patch pv my-pv -p \\\n  \'{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}\'',
                },
                {
                  type: 'note',
                  text: 'Правило для прода: Retain для stateful-данных, Delete для всего, что восстанавливается из кода. Но Retain не заменяет бэкап: диск остаётся в той же зоне и аккаунте, а удаление namespace вместе с PV снесёт и его. Путь PVC — finalizer kubernetes.io/pvc-protection (ждёт, пока под отпустит том), путь PV — kubernetes.io/pv-protection. Дешевле зоопарка брошенных PV — VolumeSnapshot в отдельный класс хранения.',
                },
              ],
            },
            {
              id: 'k8-l16-s5',
              title: 'Проверь себя: reclaimPolicy',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте reclaimPolicy и её поведение',
                pairs: [
                  { left: 'Retain', right: 'PV остаётся в Released, данные целы' },
                  { left: 'Delete', right: 'PV и физический диск удаляются' },
                  { left: 'Released', right: 'Статус PV после удаления PVC при Retain' },
                  { left: 'Available', right: 'Статус PV после очистки claimRef' },
                ],
                explanation:
                  'Retain — данные сохранены. Delete — диск удалён. Released — PV «освобождён», но не переиспользуется. Available — PV готов к новому PVC (после claimRef = null). Для прода — Retain.',
              },
            },
          ],
        },
        {
          id: 'k8-l17',
          title: 'StorageClass и динамическое выделение',
          minutes: 30,
          steps: [
            {
              id: 'k8-l17-s1',
              title: 'Динамическое выделение',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Создавать PV вручную неудобно: заканчиваются, не подходят по размеру, нужно заботиться о них. StorageClass — «шаблон», по которому PV создаётся автоматически при появлении PVC. Кластерный админ настраивает 2–3 класса, пользователи просто заказывают PVC.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'StorageClass (обычно создаёт админ/облако)',
                  code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: ebs.csi.aws.com     # AWS EBS; для GCP — pd.csi.storage.gke.io
parameters:
  type: gp3
  encrypted: "true"
reclaimPolicy: Delete            # Delete | Retain
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true       # можно расширять`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'PVC — PV создастся автоматически',
                  code: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-data
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: fast-ssd    # ← здесь
  resources:
    requests:
      storage: 20Gi`,
                },
                {
                  type: 'list',
                  items: [
                    'provisioner — CSI-драйвер (aws-ebs, gce-pd, csi.vsphere, nfs.csi)',
                    'reclaimPolicy: Delete — PV и диск удаляются при удалении PVC; Retain — остаются',
                    'volumeBindingMode: Immediate (по умолчанию) — сразу создаёт диск',
                    'volumeBindingMode: WaitForFirstConsumer — ждёт, когда под запланируется на узел (важно для zone-aware дисков)',
                    'allowVolumeExpansion: true — PVC можно увеличивать без пересоздания',
                  ],
                },
                { type: 'note', text: 'Обычно в кластере есть default StorageClass — если в PVC не указать storageClassName, используется он. Проверьте: kubectl get storageclass — у одного из них будет (default).' },
                {
                  type: 'p',
                  text: 'StorageClass — декларация, а создаёт том CSI-драйвер. Он состоит из controller-плагина (Deployment, вызывает CreateVolume/DeleteVolume/AttachVolume в API облака) и node-плагина (DaemonSet на каждом узле, делает NodeStageVolume/NodePublishVolume, то есть mount). Между ними — sidecar-контейнеры kubernetes-csi, которые переводят объекты Kubernetes в вызовы CSI. Поэтому «диск не создался» почти всегда означает «смотри логи external-provisioner», а не kubelet.',
                },
                {
                  type: 'table',
                  caption: 'CSI sidecar-контейнеры',
                  head: ['Sidecar', 'Зачем'],
                  rows: [
                    ['external-provisioner', 'создаёт и удаляет том по PVC (CreateVolume/DeleteVolume)'],
                    ['external-attacher', 'привязывает том к узлу через VolumeAttachment'],
                    ['external-resizer', 'расширяет том при увеличении PVC (allowVolumeExpansion)'],
                    ['external-snapshotter', 'превращает VolumeSnapshot в снапшот облака'],
                    ['node-driver-registrar', 'регистрирует драйвер в kubelet через plugin socket'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'StorageClass с ограничением зон и параметрами драйвера',
                  lang: 'yaml',
                  code: 'apiVersion: storage.k8s.io/v1\nkind: StorageClass\nmetadata:\n  name: ebs-gp3-zonal\n  annotations:\n    storageclass.kubernetes.io/is-default-class: "true"\nprovisioner: ebs.csi.aws.com\nparameters:\n  type: gp3\n  iops: "6000"\n  throughput: "250"\n  encrypted: "true"\n  csi.storage.k8s.io/fstype: ext4\nreclaimPolicy: Retain\nvolumeBindingMode: WaitForFirstConsumer\nallowVolumeExpansion: true\nmountOptions: [noatime]\nallowedTopologies:\n  - matchLabelExpressions:\n      - key: topology.kubernetes.io/zone\n        values: [eu-central-1a, eu-central-1b]',
                },
                {
                  type: 'list',
                  items: [
                    'большинство полей StorageClass неизменяемы: provisioner и reclaimPolicy у существующего класса не поменять — только создать новый и мигрировать PVC (менять можно allowVolumeExpansion и mountOptions)',
                    'is-default-class должен быть ровно у одного класса; при нескольких поведение зависит от порядка и это источник «непредсказуемых» дисков',
                    'kubectl get csidriver и kubectl get volumeattachment показывают, какие драйверы есть и куда подключены тома',
                    'CSI migration: старые in-tree плагины (kubernetes.io/aws-ebs) переехали на CSI, старые PV продолжают работать через миграцию',
                    'allowVolumeExpansion: true не отменяет ограничений драйвера — ФС расширяется только при поддержке growfs и часто требует рестарта пода',
                  ],
                },
              ],
            },
            {
              id: 'k8-l17-s2',
              title: 'StatefulSet + PVC template',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В StatefulSet volumeClaimTemplates автоматически создаёт PVC на каждый под: data-postgres-0, data-postgres-1, data-postgres-2. При пересоздании пода PVC переиспользуется — данные сохраняются.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'PVC на каждый под',
                  code: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres-headless
  replicas: 3
  selector:
    matchLabels: { app: postgres }
  template:
    metadata:
      labels: { app: postgres }
    spec:
      containers:
        - name: postgres
          image: postgres:16
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        storageClassName: fast-ssd
        resources:
          requests:
            storage: 20Gi`,
                },
                { type: 'note', text: 'При удалении StatefulSet PVC НЕ удаляются автоматически — это защита от потери данных. Приходится удалять вручную: kubectl delete pvc data-postgres-0. Считайте это фичей, а не багом.' },
                {
                  type: 'p',
                  text: 'StatefulSet даёт поду стабильную идентичность: hostname, DNS-имя и PVC с именем <volume>-<sts>-<ordinal>. Под postgres-1 всегда получает data-postgres-1, даже если его пересоздали на другом узле — данные «переезжают» вместе с именем. Именно поэтому StatefulSet требует headless Service (serviceName) и обычно volumeBindingMode: WaitForFirstConsumer: иначе диск может оказаться не в той зоне, где планируется под.',
                },
                {
                  type: 'code',
                  caption: 'Политика хранения PVC и канареечное обновление',
                  lang: 'yaml',
                  code: 'apiVersion: apps/v1\nkind: StatefulSet\nmetadata:\n  name: postgres\nspec:\n  replicas: 3\n  podManagementPolicy: Parallel\n  updateStrategy:\n    type: RollingUpdate\n    rollingUpdate:\n      partition: 2            # обновятся только ординалы >= 2\n  persistentVolumeClaimRetentionPolicy:\n    whenDeleted: Retain       # удалили STS — PVC остались\n    whenScaled: Delete        # scale down — PVC удаляются\n  selector:\n    matchLabels: { app: postgres }\n  template:\n    metadata:\n      labels: { app: postgres }',
                },
                {
                  type: 'list',
                  items: [
                    'podManagementPolicy: OrderedReady (по умолчанию) не запускает под N+1, пока N не Ready; Parallel быстрее, но ломает логику кворума',
                    'updateStrategy: RollingUpdate с partition — штатный «канареечный» апдейт stateful-набора без отдельного окружения',
                    'OnDelete — обновление только при ручном удалении пода: полный контроль DBA',
                    'scale down удаляет поды с конца (N-1 → 0) и оставляет PVC — это защита, а не баг',
                    'persistentVolumeClaimRetentionPolicy (1.27 GA) — единственный штатный способ удалять PVC вместе с STS: раньше это делали скриптом',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классический вопрос: «удалили StatefulSet — что с данными?» — «PVC остались, данные целы; при повторном создании STS с тем же именем в том же namespace поды их подхватят». Обратная сторона: пересоздание STS в другом namespace или под другим именем создаст новые PVC и пустую БД — namespace и имя входят в идентичность тома. И не пытайтесь «переиспользовать» PVC между двумя STS: он уже Bound.',
                },
              ],
            },
            {
              id: 'k8-l17-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт при удалении StatefulSet с 3 репликами и volumeClaimTemplates?',
                options: [
                  { id: 'a', text: 'PVC и их диски удалятся вместе со StatefulSet' },
                  { id: 'b', text: 'PVC останутся — данные сохранятся, удалять вручную' },
                  { id: 'c', text: 'StatefulSet нельзя удалить, пока есть PVC' },
                  { id: 'd', text: 'PVC удалятся только через kubectl delete pvc --all' },
                ],
                correct: ['b'],
                explanation:
                  'Это защита от случайной потери данных: StatefulSet удалили, PVC (и данные на дисках) остались. Приходится удалять вручную через kubectl delete pvc data-postgres-0, data-postgres-1 и т.д.',
              },
            },
            {
              id: 'k8-l17-s4',
              title: 'WaitForFirstConsumer: зачем',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Облачные диски (EBS, GCE PD) привязаны к зоне (zone). Если PV создан в zone-a, а под запланирован на узел в zone-b — под не сможет подключить диск. WaitForFirstConsumer решает: сначала планируется под, потом создаётся диск в той же зоне.' },
                {
                  type: 'mermaid',
                  caption: 'Immediate vs WaitForFirstConsumer',
                  code: `graph TB
                    subgraph Immediate["Immediate (по умолчанию)"]
                        I1["PVC создан"] --> I2["PV в zone-a"]
                        I3["Под хочу в zone-b"] --> I4["❌ не может подключить"]
                    end
                    subgraph Wait["WaitForFirstConsumer"]
                        W1["PVC создан"] --> W2["Под планируется"]
                        W2 --> W3["Под в zone-b"]
                        W3 --> W4["PV в zone-b"]
                        W4 --> W5["✅ работает"]
                    end`,
                },
                {
                  type: 'list',
                  items: [
                    'Облачные диски привязаны к зоне (EBS, GCE PD)',
                    'Immediate: PV создаётся сразу, может оказаться не в той зоне',
                    'WaitForFirstConsumer: PV создаётся после планирования пода',
                    'Стандарт для multi-zone кластеров',
                    'В managed-кластерах обычно уже настроено правильно',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «что такое WaitForFirstConsumer?» — «PV создаётся после планирования пода, чтобы диск оказался в той же зоне». «Зачем?» — «EBS/GCE PD привязаны к зоне; без этого под не сможет подключить диск». Это частая проблема при самодельных кластерах.' },
                {
                  type: 'p',
                  text: 'WaitForFirstConsumer реализуется в планировщике (плагин VolumeBinding), а не в контроллере PV: kube-scheduler при выборе узла проверяет, сможет ли CSI создать и подключить том в зоне этого узла, и только потом создаёт PV. Поэтому PVC висит в Pending с событием «waiting for first consumer to be created before binding» — это норма, а не ошибка. Пока под не появился, диска не существует вообще, и платить за него не нужно.',
                },
                {
                  type: 'list',
                  items: [
                    'Immediate + multi-zone: PV создаётся в произвольной зоне, а под с nodeSelector/affinity в другой зоне навсегда получает «node(s) had volume node affinity conflict»',
                    'WFFC + topologySpreadConstraints: планировщик сам разложит реплики по зонам и создаст диски именно там',
                    'allowedTopologies в StorageClass ограничивает список зон, иначе доступны все зоны региона',
                    'Сменить зону существующего PVC нельзя: только снапшот и новый PVC в нужной зоне',
                    'local PV и WFFC — единственный способ не «прибить» под к случайному узлу',
                  ],
                },
                {
                  type: 'code',
                  caption: 'Диагностика планирования с томом',
                  lang: 'bash',
                  code: 'kubectl describe pvc postgres-data-0 | sed -n \'/Events/,$p\'\n# Warning  ProvisioningFailed  node(s) had volume node affinity conflict\n\nkubectl get pv -o custom-columns=\\\nNAME:.metadata.name,ZONE:.spec.nodeAffinity,STATUS:.status.phase\nkubectl get volumeattachment\nkubectl describe pod postgres-0 | grep -A3 -i \'volume\\|node affinity\'\n\n# Проверить, что зона пода и зона диска совпадают\nkubectl get pod postgres-0 -o jsonpath=\'{.spec.nodeName}\'\nkubectl get node <node> -o jsonpath=\'{.metadata.labels.topology\\.kubernetes\\.io/zone}\'',
                },
                {
                  type: 'note',
                  text: 'Практический совет: в multi-zone кластере всегда WFFC плюс topologySpreadConstraints по зоне. И помните: если под уже запущен с Immediate-PV в zone-a, а узел выбыл, под не переедет в zone-b — диск живёт в zone-a. Восстановление: снапшот → новый PVC (создастся в зоне нового пода) → пересоздание пода на новом PVC.',
                },
              ],
            },
            {
              id: 'k8-l17-s5',
              title: 'Проверь себя: StorageClass',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте параметр StorageClass и его назначение',
                pairs: [
                  { left: 'provisioner', right: 'CSI-драйвер (aws-ebs, gce-pd)' },
                  { left: 'reclaimPolicy: Delete', right: 'Удалить PV и диск при удалении PVC' },
                  { left: 'volumeBindingMode: WaitForFirstConsumer', right: 'Создать PV в зоне, где запланирован под' },
                  { left: 'allowVolumeExpansion: true', right: 'Можно расширять PVC без пересоздания' },
                ],
                explanation:
                  'provisioner — «кто создаёт диск». reclaimPolicy — «что с ним после PVC». WaitForFirstConsumer — «создать в нужной зоне». allowVolumeExpansion — «можно ли увеличить». На собеседовании middle: «как расширить PVC?» — «если allowVolumeExpansion: true — edit PVC, увеличить storage».',
              },
            },
          ],
        },
        {
          id: 'k8-l18',
          title: 'Практика: PostgreSQL в Kubernetes',
          minutes: 35,
          steps: [
            {
              id: 'k8-l18-s1',
              title: 'Полный манифест',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'StatefulSet + Headless Service + PVC template',
                  code: `apiVersion: v1
kind: Secret
metadata:
  name: postgres-secret
type: Opaque
stringData:
  POSTGRES_PASSWORD: "super-secret"
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-headless
spec:
  clusterIP: None
  selector:
    app: postgres
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres-headless
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: postgres-secret
                  key: POSTGRES_PASSWORD
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata   # подкаталог, иначе initdb ругается
          resources:
            requests: { cpu: 200m, memory: 256Mi }
            limits:   { cpu: 1,    memory: 1Gi }
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", "postgres"]
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            exec:
              command: ["pg_isready", "-U", "postgres"]
            initialDelaySeconds: 30
            periodSeconds: 15
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        storageClassName: fast-ssd
        resources:
          requests:
            storage: 20Gi`,
                },
                {
                  type: 'list',
                  items: [
                    'PGDATA=/var/lib/postgresql/data/pgdata — обязательно! Иначе initdb упадёт на пустом каталоге',
                    'readinessProbe через pg_isready — K8s не шлёт трафик, пока БД не готова',
                    'livenessProbe — перезапускает, если БД зависла (но не путать с «медленно грузится»)',
                    'requests/limits — обязательно, иначе под может съесть весь узел',
                    'Secret для пароля — не ENV в манифесте',
                  ],
                },
                { type: 'note', text: 'Postgres в K8s — это не «задеплоил и забыл». С 1 репликой всё просто. С репликацией — нужен Patroni, Zalando postgres-operator или CloudNativePG. В продакшене чаще берут managed (RDS, Cloud SQL), а не разворачивают в кластере. Но для понимания StatefulSet и PVC — это классический пример.' },
                {
                  type: 'p',
                  text: 'Манифест выше рабочий, но продакшн-надёжность определяется тем, чего в нём нет. startupProbe: initdb на большом диске может идти минуты, и liveness с initialDelaySeconds: 30 убьёт под в середине инициализации — классическая причина «БД в CrashLoopBackOff на пустом месте». Корректный preStop и terminationGracePeriodSeconds обеспечивают дренаж соединений при переезде pod. QoS-класс Guaranteed защищает от eviction при нехватке памяти на узле.</',
                },
                {
                  type: 'code',
                  caption: 'startupProbe, preStop, ресурсы и PDB',
                  lang: 'yaml',
                  code: 'spec:\n  terminationGracePeriodSeconds: 60\n  containers:\n    - name: postgres\n      startupProbe:                    # до 5 минут на инициализацию\n        exec: { command: ["pg_isready", "-U", "postgres"] }\n        periodSeconds: 5\n        failureThreshold: 60\n      livenessProbe:\n        exec: { command: ["pg_isready", "-U", "postgres"] }\n        periodSeconds: 15\n      readinessProbe:\n        exec: { command: ["pg_isready", "-U", "postgres"] }\n        periodSeconds: 5\n      lifecycle:\n        preStop:\n          exec: { command: ["sh", "-c", "pg_ctl stop -m fast -D /var/lib/postgresql/data/pgdata"] }\n      resources:\n        requests: { cpu: "1", memory: 2Gi }\n        limits:   { cpu: "1", memory: 2Gi }   # Guaranteed\n---\napiVersion: policy/v1\nkind: PodDisruptionBudget\nmetadata:\n  name: postgres-pdb\nspec:\n  maxUnavailable: 0        # имеет смысл только при >=2 репликах\n  selector:\n    matchLabels: { app: postgres }',
                },
                {
                  type: 'list',
                  items: [
                    'QoS: requests == limits для cpu и memory даёт Guaranteed — под уходит в конец очереди на eviction',
                    'PDB с maxUnavailable: 0 на одной реплике навсегда блокирует kubectl drain: для single-replica БД он бесполезен и опасен',
                    'PDB имеет смысл при ≥2 репликах (Patroni, CloudNativePG); частая ошибка — selector не совпал с labels пода, и PDB «не видит» поды',
                    'topologySpreadConstraints: maxSkew 1 по topology.kubernetes.io/zone, whenUnsatisfiable: ScheduleAnyway — ровно по поду в зону',
                    'fsGroup (999 для образа postgres) нужен, иначе PVC смонтируется root-only и initdb упадёт с permission denied',
                    'для local PV — nodeAffinity к конкретному узлу плюс tolerations под его taint',
                  ],
                },
                {
                  type: 'note',
                  text: 'Пробы не должны лечить: liveness перезапускает контейнер, readiness убирает под из endpoints, startupProbe только ждёт. Если liveness проверяет наличие соединений к БД, при деградации сети вы получите каскад рестартов всех реплик — проверяйте локальное состояние процесса (pg_isready без сети, SELECT 1 по unix-socket), а не удалённые зависимости.',
                },
              ],
            },
            {
              id: 'k8-l18-s2',
              title: 'Резервное копирование',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'CronJob для бэкапа',
                  code: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: postgres-backup
spec:
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: postgres:16
              command:
                - /bin/sh
                - -c
                - |
                  pg_dump -h postgres-0.postgres-headless \\
                          -U postgres appdb | \\
                  gzip > /backup/db-$(date +%F).sql.gz
              env:
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: postgres-secret
                      key: POSTGRES_PASSWORD
              volumeMounts:
                - name: backup
                  mountPath: /backup
          volumes:
            - name: backup
              persistentVolumeClaim:
                claimName: backup-pvc`,
                },
                {
                  type: 'list',
                  items: [
                    'pg_dump — логический бэкап (SQL-дамп)',
                    'gzip — сжать, иначе диск забьётся',
                    'concurrencyPolicy: Forbid — не запускать новый бэкап, если предыдущий идёт',
                    'backup-pvc — отдельный PVC для бэкапов (не тот же, что у БД!)',
                    'Для восстановления: gunzip -c dump.sql.gz | psql -U postgres appdb',
                  ],
                },
                { type: 'note', text: 'PVC с бэкапами — это НЕ бэкап в смысле disaster recovery. Если узел умрёт или кластер сломается — PVC тоже может пропасть. Настоящий бэкап — в Object Storage (S3, GCS), откуда его можно восстановить на любом кластере. Для продакшена — pgBackRest, Barman, Velero.' },
                {
                  type: 'p',
                  text: 'pg_dump даёт консистентный снимок на момент старта, но восстанавливается медленно (переигрывание SQL) и не даёт точек восстановления между бэкапами. Физический бэкап плюс WAL-архив (pgBackRest, Barman) дают PITR с точностью до секунды. Снапшот диска быстрый, но «грязный», если снимать его без согласования с СУБД: корректно либо останавливать запись, либо использовать pg_backup_start/pg_backup_stop, либо облачный снапшот с гарантией консистентности ФС. Это три разных инструмента с разными RPO и RTO, и путать их — типичная ошибка.',
                },
                {
                  type: 'table',
                  caption: 'RPO и RTO для разных схем',
                  head: ['Метод', 'RPO', 'RTO', 'Когда'],
                  rows: [
                    ['pg_dump в S3 раз в сутки', 'до 24 ч', 'минуты–часы', 'небольшие БД, простые требования'],
                    ['WAL-архив + basebackup', 'секунды', 'минуты', 'прод, PITR обязателен'],
                    ['VolumeSnapshot CSI', 'на момент снапшота', 'секунды–минуты', 'быстрый откат, клонирование окружений'],
                    ['Velero (namespace)', 'на момент бэкапа', 'минуты', 'DR целиком: манифесты и PV'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'CloudNativePG: оператор вместо самодельного CronJob',
                  lang: 'yaml',
                  code: 'apiVersion: postgresql.cnpg.io/v1\nkind: Cluster\nmetadata:\n  name: pg-prod\nspec:\n  instances: 3\n  storage:\n    size: 100Gi\n    storageClass: fast-ssd\n  backup:\n    retentionPolicy: "30d"\n    barmanObjectStore:\n      destinationPath: s3://pg-backups/prod\n      s3Credentials:\n        accessKeyId: { name: pg-s3, key: ACCESS_KEY_ID }\n        secretAccessKey: { name: pg-s3, key: SECRET_ACCESS_KEY }\n      wal: { compression: gzip, maxParallel: 8 }\n  scheduledBackup:\n    - name: nightly\n      schedule: "0 0 2 * * *"      # 6 полей: секунды включены\n      backupOwnerReference: self',
                },
                {
                  type: 'list',
                  items: [
                    'CronJob-бэкап: startingDeadlineSeconds (иначе после сна кластера прогоны пропускаются молча), activeDeadlineSeconds, ttlSecondsAfterFinished',
                    'Бэкап без теста восстановления не считается бэкапом: раз в квартал поднимайте кластер из дампа и меряйте время',
                    'Шифрование и retention — на стороне S3 lifecycle/Object Lock, а не в CronJob',
                    'Ключи S3 — через IRSA/Workload Identity, а не статичные ключи в Secret',
                    'Правило 3-2-1: три копии, два носителя, одна вне площадки',
                  ],
                },
              ],
            },
            {
              id: 'k8-l18-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что обязательно для PostgreSQL в StatefulSet?',
                options: [
                  { id: 'a', text: 'Service с clusterIP: None (Headless)' },
                  { id: 'b', text: 'volumeClaimTemplates для хранения данных' },
                  { id: 'c', text: 'Deployment вместо StatefulSet' },
                  { id: 'd', text: 'readinessProbe через pg_isready' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'БД в K8s — всегда StatefulSet (не Deployment!), с Headless Service для стабильных DNS, с PVC для данных, с readiness/liveness probes. Deployment для БД — классическая ошибка, которая приведёт к потере данных.',
              },
            },
            {
              id: 'k8-l18-s4',
              title: 'Проверь себя: восстановление',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему pg_dump + PVC с бэкапами — это НЕ настоящий бэкап (disaster recovery)?',
                options: [
                  { id: 'a', text: 'pg_dump медленный' },
                  { id: 'b', text: 'PVC привязан к кластеру/зоне: при потере кластера бэкапы тоже пропадут' },
                  { id: 'c', text: 'pg_dump не работает в CronJob' },
                  { id: 'd', text: 'PVC нельзя монтировать в CronJob' },
                ],
                correct: ['b'],
                explanation:
                  'PVC живёт в том же кластере (и обычно в той же зоне). Если кластер сломался или зона недоступна — и БД, и бэкапы пропали. Настоящий бэкап — в Object Storage (S3, GCS), вне кластера. Для K8s — Velero (бэкап ресурсов + PV в S3).',
              },
            },
            {
              id: 'k8-l18-s5',
              title: 'Проверь себя: PGDATA',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какую переменную окружения нужно указать в Postgres, чтобы `initdb` не падал на непустом каталоге (например, `/var/lib/postgresql/data/pgdata`)?',
                accepted: ['PGDATA', 'pgdata', 'PGDATA=/var/lib/postgresql/data/pgdata'],
                placeholder: 'переменная',
                hint: 'Postgres Data Directory',
                explanation:
                  'PGDATA — путь к каталогу данных. Если монтировать PVC прямо в /var/lib/postgresql/data, там может быть lost+found — initdb упадёт («directory not empty»). Решение: PGDATA=/var/lib/postgresql/data/pgdata (подкаталог). Классическая ошибка при запуске Postgres в K8s.',
              },
            },

            {
              id: 'k8-l18-s6',
              title: 'Проверьте StatefulSet и PVC',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как StatefulSet связывает постоянное хранилище с репликами?',
                options: [
                  {
                    id: 'a',
                    text: 'Через volumeClaimTemplates создаёт отдельный PVC для каждого ordinal pod'
                  },
                  {
                    id: 'b',
                    text: 'Все pod всегда используют один общий emptyDir'
                  },
                  {
                    id: 'c',
                    text: 'Через ConfigMap с бинарными данными'
                  },
                  {
                    id: 'd',
                    text: 'Через image layer контейнера'
                  }
                ],
                correct: [
                  'a'
                ],
                explanation: 'volumeClaimTemplates создаёт отдельный claim для каждой реплики StatefulSet. Так сохраняется стабильная связь pod identity и volume claim.'
              }
            },
            {
              id: 'k8-l18-s7',
              title: 'Сопоставьте объекты хранения',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте Kubernetes-объект и его назначение.',
                pairs: [
                  {
                    left: 'PV',
                    right: 'Представляет доступный ресурс хранения в кластере'
                  },
                  {
                    left: 'PVC',
                    right: 'Запрос приложения на объём и параметры хранения'
                  },
                  {
                    left: 'StorageClass',
                    right: 'Описывает класс и динамическое provision-хранилище'
                  },
                  {
                    left: 'VolumeSnapshot',
                    right: 'Снимок содержимого тома через CSI'
                  }
                ],
                explanation: 'PVC запрашивает storage, PV представляет ресурс, StorageClass задаёт provisioner и параметры, а snapshot зависит от CSI-поддержки.'
              }
            },
            {
              id: 'k8-l18-s8',
              title: 'Код: запрос расширения PVC',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Измените PVC так, чтобы запросить 20Gi. Предполагается, что StorageClass поддерживает expansion.',
                starterCode: 'resources: { requests: { storage: 5Gi } }',
                placeholder: 'resources:\n  requests:\n    storage: 20Gi',
                mustInclude: [
                  {
                    pattern: 'requests',
                    message: 'Задайте requests'
                  },
                  {
                    pattern: 'storage:\\s*20Gi',
                    message: 'Запросите 20Gi'
                  }
                ],
                explanation: 'Расширение начинается с увеличения PVC request. Возможность и порядок расширения зависят от StorageClass, CSI driver и файловой системы. Уменьшение PVC обычно не поддерживается.'
              }
            },
            {
              id: 'k8-l18-s9',
              title: 'Проверьте восстановление данных',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие элементы нужны для проверяемого backup/restore процесса?',
                options: [
                  {
                    id: 'a',
                    text: 'Согласованный backup БД и данных приложения'
                  },
                  {
                    id: 'b',
                    text: 'Регулярная проверка восстановления в изолированной среде'
                  },
                  {
                    id: 'c',
                    text: 'Документированные RPO и RTO'
                  },
                  {
                    id: 'd',
                    text: 'Считать snapshot единственной гарантией восстановления'
                  }
                ],
                correct: ['a', 'b', 'c'],
                explanation: 'Snapshot — лишь один артефакт. Нужны согласованность, проверка restore, измеримые RPO/RTO и план восстановления зависимостей.'
              }
            },
            {
              id: 'k8-l18-s10',
              title: 'Диагностика Pending PVC',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой командой посмотреть события PVC и причину, по которой claim не привязался к PV?',
                accepted: [
                  'kubectl describe pvc',
                  'describe pvc'
                ],
                placeholder: 'kubectl describe pvc <name>',
                hint: 'Нужна команда, которая показывает Events и условия объекта.',
                explanation: '`kubectl describe pvc` показывает состояние claim и Events; далее проверяют StorageClass, provisioner и CSI controller.'
              }
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — RBAC и безопасность (было k8-m7)
    // ─────────────────────────────────────────────
    {
      id: 'k8-a-m3',
      title: 'RBAC и безопасность',
      lessons: [
        {
          id: 'k8-l19',
          title: 'ServiceAccount: идентичность пода',
          minutes: 25,
          steps: [
            {
              id: 'k8-l19-s1',
              title: 'Зачем ServiceAccount',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда под хочет обратиться к Kubernetes API (например, посмотреть другие поды, обновить ConfigMap), ему нужна идентичность. ServiceAccount — это «пользователь» для пода. Каждый под получает токен ServiceAccount (mount в /var/run/secrets/kubernetes.io/serviceaccount/token).' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Явный ServiceAccount',
                  code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: myapp-sa
  namespace: production
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  template:
    spec:
      serviceAccountName: myapp-sa    # ← указать
      containers:
        - name: myapp
          image: myapp:1.4.2`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Отключить монтирование токена (если API не нужен)',
                  code: `spec:
  template:
    spec:
      automountServiceAccountToken: false    # ← не монтировать токен
      containers:
        - name: myapp
          image: myapp:1.4.2`,
                },
                { type: 'note', text: 'По умолчанию в каждый под монтируется токен default ServiceAccount. Если приложению НЕ нужен доступ к K8s API (99% случаев) — отключите автомонтирование: automountServiceAccountToken: false. Это уменьшает поверхность атаки.' },
                {
                  type: 'p',
                  text: 'ServiceAccount — namespaced-объект и единственная учётка, которую можно выдать поду. Аутентификация идёт по подписанному JWT: apiserver проверяет подпись и превращает токен в пользователя system:serviceaccount:<ns>:<name> и группы system:serviceaccounts, system:serviceaccounts:<ns>, system:authenticated. Права даёт только RBAC: сам ServiceAccount не даёт ничего, и «создал SA — всё заработало» не бывает. Именно эта тройка (SA + токен + binding) и есть идентичность пода.',
                },
                {
                  type: 'code',
                  caption: 'SA, права и imagePullSecrets',
                  lang: 'yaml',
                  code: 'apiVersion: v1\nkind: ServiceAccount\nmetadata:\n  name: ci-deployer\n  namespace: production\nimagePullSecrets:\n  - name: ghcr-pull\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: deployer\n  namespace: production\nrules:\n  - apiGroups: ["apps"]\n    resources: ["deployments"]\n    verbs: ["get", "list", "patch", "update"]\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata:\n  name: ci-deployer\n  namespace: production\nsubjects:\n  - kind: ServiceAccount\n    name: ci-deployer\n    namespace: production\nroleRef:\n  kind: Role\n  name: deployer\n  apiGroup: rbac.authorization.k8s.io',
                },
                {
                  type: 'list',
                  items: [
                    'serviceAccountName задаётся в spec.template.spec; при опечатке под молча получит default',
                    'imagePullSecrets на SA избавляет от дублирования в каждом поде и от расхождения между окружениями',
                    'не используйте default SA для приложений: он общий, и права одного приложения станут правами всех',
                    'kubectl create token ci-deployer -n production --duration=10m — быстрый способ проверить права вручную',
                    'serviceAccountName в запущенном поде неизменяем: смена требует пересоздания пода (rollout)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка: kubectl auth can-i list pods --as=system:serviceaccount:production:ci-deployer -n production. Для аудита: в apiserver audit log ищите user.username, начинающийся с system:serviceaccount: — это самый недооценённый источник данных о компрометации. Отдельный SA на каждое приложение даёт ещё и нормальную трассировку «кто сделал» в events.',
                },
              ],
            },
            {
              id: 'k8-l19-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Приложению не нужен доступ к Kubernetes API. Что сделать с ServiceAccount?',
                options: [
                  { id: 'a', text: 'Удалить ServiceAccount default' },
                  { id: 'b', text: 'Установить automountServiceAccountToken: false' },
                  { id: 'c', text: 'Ничего, это безопасно по умолчанию' },
                  { id: 'd', text: 'Поставить clusterIP: None' },
                ],
                correct: ['b'],
                explanation:
                  'automountServiceAccountToken: false отключает монтирование токена в под. Если токен не нужен — его не должно быть. Это одна из базовых практик безопасности (не оставлять лишние креды).',
              },
            },
            {
              id: 'k8-l19-s3',
              title: 'Проверь себя: идентичность',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какое поле в spec пода указывает, какой ServiceAccount использовать?',
                accepted: ['serviceAccountName', 'serviceAccountName:', 'spec.serviceAccountName'],
                placeholder: 'поле',
                hint: 'camelCase, начинается с service',
                explanation:
                  'spec.serviceAccountName: myapp-sa — указывает, чей токен монтировать в под. По умолчанию — default ServiceAccount в namespace. На собеседовании junior DevOps: «как под аутентифицируется в K8s API?» — «через токен ServiceAccount».',
              },
            },
            {
              id: 'k8-l19-s4',
              title: 'Token projection и audience',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Раньше токен ServiceAccount был долгоживущим JWT, который «жил» в Secret. В новых версиях K8s — token projection: короткоживущий токен, автоматически обновляемый kubelet, с указанием audience (кому он предназначен). Это безопаснее.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Token projection',
                  code: `spec:
  containers:
    - name: myapp
      image: myapp:1.4.2
      volumeMounts:
        - name: token
          mountPath: /var/run/secrets/tokens
          readOnly: true
  volumes:
    - name: token
      projected:
        sources:
          - serviceAccountToken:
              path: vault-token
              audience: vault.example.com
              expirationSeconds: 3600    # 1 час, автообновление`,
                },
                {
                  type: 'list',
                  items: [
                    'Token projection — короткоживущие токены (1 час)',
                    'Audience — кому токен (Vault, AWS, свой API)',
                    'Автообновление — kubelet обновляет токен до истечения',
                    'ServiceAccountTokenVolumeProjection — стандарт с 1.20+',
                    'Старые Secrets с токеном (kubernetes.io/service-account-token) — deprecated',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «как под получает токен для Vault?» — «token projection с audience=vault.example.com». «Почему не старый Secret?» — «старый долгоживущий, projection — короткоживущий с автообновлением». Это про безопасность: утёк токен — истечёт через час.' },
                {
                  type: 'p',
                  text: 'С 1.22 (BoundServiceAccountTokenVolume GA) kubelet получает токен через TokenRequest API с ограниченным сроком (по умолчанию 1 час, обновление после ~80% TTL) и монтирует его как projected volume. Токен привязан к объекту: aud (audience), sub (system:serviceaccount:ns:name), exp, iat, а также kubernetes.io с namespace, именем и uid пода и узлом. При удалении пода токен перестаёт приниматься apiserver-ом, поэтому украденный токен живёт не дольше пода.',
                },
                {
                  type: 'table',
                  caption: 'Три способа получить токен',
                  head: ['Способ', 'TTL', 'Статус'],
                  rows: [
                    ['Legacy Secret kubernetes.io/service-account-token', 'бесконечно', 'deprecated, автоматически не создаётся с 1.24'],
                    ['Projected volume (TokenRequest)', '1 ч, авто-ротация', 'стандарт'],
                    ['kubectl create token', 'от 10m, ограничено настройкой apiserver (обычно до 24 ч)', 'для ручной проверки и CI'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Токен с audience и запрос к API',
                  lang: 'bash',
                  code: 'TOKEN=$(kubectl create token ci-deployer -n production \\\n  --duration=15m --audience=my-api)\n\ncurl -s -H "Authorization: Bearer $TOKEN" \\\n  --cacert /var/run/secrets/kubernetes.io/serviceaccount/ca.crt \\\n  https://kubernetes.default.svc/api/v1/namespaces/production/pods\n\n# Список audience, которые принимает apiserver\nkubectl get --raw /api/v1/namespaces/production/serviceaccounts/ci-deployer/token',
                },
                {
                  type: 'note',
                  text: 'Audience — ключ к федерации: AWS STS проверяет aud=sts.amazonaws.com и sub=system:serviceaccount:production:s3-writer через OIDC-провайдер кластера (IRSA), GCP использует Workload Identity, Azure — Workload Identity Federation. Статичные ключи не нужны. Два правила эксплуатации: приложение должно перечитывать файл токена (а не кэшировать его в памяти) и никогда не класть токен в env-переменную — она не обновляется. Для Vault то же самое: auth/kubernetes с audience=vault.example.com.',
                },
              ],
            },
            {
              id: 'k8-l19-s5',
              title: 'Проверь себя: token projection',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте поле и его назначение',
                pairs: [
                  { left: 'serviceAccountName', right: 'Какой SA использовать для пода' },
                  { left: 'audience', right: 'Кому предназначен токен (Vault, AWS)' },
                  { left: 'expirationSeconds', right: 'Время жизни токена (автообновление)' },
                  { left: 'automountServiceAccountToken', right: 'Монтировать ли токен вообще' },
                ],
                explanation:
                  'serviceAccountName — «кто». audience — «кому». expirationSeconds — «сколько живёт». automountServiceAccountToken — «монтировать ли». Token projection — безопасный способ: короткоживущие токены с аудиторией.',
              },
            },
          ],
        },
        {
          id: 'k8-l20',
          title: 'RBAC: кто что может',
          minutes: 35,
          steps: [
            {
              id: 'k8-l20-s1',
              title: 'Role, ClusterRole, Bindings',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'RBAC (Role-Based Access Control) — правила «кто что может делать». Четыре объекта: Role, ClusterRole, RoleBinding, ClusterRoleBinding. Отличие Role и ClusterRole — область действия: Role работает в одном namespace, ClusterRole — во всех (или для cluster-scoped ресурсов: узлы, PV).' },
                {
                  type: 'table',
                  caption: 'Что где',
                  head: ['Объект', 'Область', 'Что определяет'],
                  rows: [
                    ['Role', 'Namespace', 'Права на ресурсы в namespace'],
                    ['ClusterRole', 'Кластер', 'Права на cluster-scoped ресурсы или на все namespace'],
                    ['RoleBinding', 'Namespace', 'Связывает Role/ClusterRole с subject в namespace'],
                    ['ClusterRoleBinding', 'Кластер', 'Связывает ClusterRole с subject глобально'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Role и RoleBinding',
                  code: `# Role: можно читать поды и логи в namespace production
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: production
  name: pod-reader
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
# RoleBinding: связываем с пользователем anna
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: anna-pod-reader
  namespace: production
subjects:
  - kind: User
    name: anna                    # имя в сертификате/OIDC
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'ClusterRole и ClusterRoleBinding',
                  code: `# ClusterRole: можно смотреть узлы (cluster-scoped)
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-viewer
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["get", "list", "watch"]
---
# ClusterRoleBinding: даём это group ops-team
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: ops-node-viewer
subjects:
  - kind: Group
    name: ops-team
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: node-viewer
  apiGroup: rbac.authorization.k8s.io`,
                },
                {
                  type: 'p',
                  text: 'Ключевая тонкость: RoleBinding может ссылаться не только на Role, но и на ClusterRole. Тогда права ClusterRole «сужаются» до namespace биндинга — это стандартный способ дать человеку view в production, не давая его во всём кластере. Обратное невозможно: ClusterRoleBinding нельзя ограничить namespace, он даёт права на все namespace сразу плюс на cluster-scoped ресурсы (nodes, pv, clusterrole, crd, namespace).',
                },
                {
                  type: 'table',
                  caption: 'Четыре комбинации binding и roleRef',
                  head: ['Binding', 'roleRef', 'Результат'],
                  rows: [
                    ['RoleBinding', 'Role', 'права в namespace биндинга'],
                    ['RoleBinding', 'ClusterRole', 'права ClusterRole, но только в namespace биндинга'],
                    ['ClusterRoleBinding', 'ClusterRole', 'права на весь кластер и на cluster-scoped ресурсы'],
                    ['ClusterRoleBinding', 'Role', 'невозможно: Role — namespaced-объект'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'RoleBinding на встроенную ClusterRole view',
                  lang: 'yaml',
                  code: 'apiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata:\n  name: devs-view-prod\n  namespace: production\nsubjects:\n  - kind: Group\n    name: devs\n    apiGroup: rbac.authorization.k8s.io\n  - kind: ServiceAccount\n    name: ci-deployer\n    namespace: production\nroleRef:\n  kind: ClusterRole\n  name: view\n  apiGroup: rbac.authorization.k8s.io',
                },
                {
                  type: 'note',
                  text: 'roleRef неизменяем: «сменить роль» можно только удалив и создав binding заново. Существование subject не проверяется — опечатка в имени Group даёт binding, который ничего не делает и выглядит при этом рабочим. Для ServiceAccount всегда указывайте namespace явно: если опустить, подставится namespace самого binding, и при копировании манифестов между окружениями права тихо разъедутся. RBAC только разрешает: итоговые права — объединение всех bindings.',
                },
              ],
            },
            {
              id: 'k8-l20-s2',
              title: 'Verbs и subject kinds',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Основные verbs',
                  head: ['Verb', 'Что разрешает'],
                  rows: [
                    ['get', 'Получить один объект по имени'],
                    ['list', 'Получить список объектов'],
                    ['watch', 'Следить за изменениями (поток)'],
                    ['create', 'Создать объект'],
                    ['update', 'Обновить объект (полная замена)'],
                    ['patch', 'Частично обновить объект'],
                    ['delete', 'Удалить объект'],
                    ['deletecollection', 'Удалить все объекты (kubectl delete pods --all)'],
                  ],
                },
                {
                  type: 'table',
                  caption: 'Kinds для subject',
                  head: ['Kind', 'Кто это'],
                  rows: [
                    ['User', 'Человек (по имени в сертификате/OIDC)'],
                    ['Group', 'Группа людей (system:masters, ops-team)'],
                    ['ServiceAccount', 'Идентичность пода (namespace/name)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка прав',
                  code: `# Могу ли я (текущий контекст) делать X?
kubectl auth can-i create pods
kubectl auth can-i delete deployments --namespace production

# Могу ли я от имени другого?
kubectl auth can-i list pods --as=system:serviceaccount:production:myapp-sa
kubectl auth can-i get secrets --as=anna --namespace production

# Что вообще могу?
kubectl auth can-i --list`,
                },
                { type: 'note', text: 'Принцип наименьших привилегий: давайте ровно те права, которые нужны, и не больше. Не давайте cluster-admin, если хватит pod-reader в одном namespace. Это защита от «случайно удалил прод» и от компрометации.' },
                {
                  type: 'p',
                  text: 'Права на подресурсы отдельные: pods/log, pods/exec, pods/portforward, pods/status, deployments/scale, nodes/proxy. Право get pods не даёт читать логи, а право create pods/exec фактически равно root на узле в контексте пода — это самый опасный «безобидный» verb, который часто выдают «чтобы можно было дебажить». resourceNames ограничивает доступ конкретными объектами, но не работает с create (объекта ещё нет), deletecollection и list/watch (выборку по имени не ограничить).',
                },
                {
                  type: 'code',
                  caption: 'Наименьшие привилегии на практике',
                  lang: 'yaml',
                  code: 'rules:\n  - apiGroups: [""]\n    resources: ["pods", "pods/log"]\n    verbs: ["get", "list"]\n  # pods/exec сознательно не выдаём: это фактически root на узле в контексте пода\n  - apiGroups: [""]\n    resources: ["configmaps"]\n    resourceNames: ["app-config"]    # только конкретный объект\n    verbs: ["get", "update"]\n  - apiGroups: ["apps"]\n    resources: ["deployments", "deployments/scale"]\n    verbs: ["get", "list", "patch"]\n  - nonResourceURLs: ["/healthz", "/version"]\n    verbs: ["get"]',
                },
                {
                  type: 'list',
                  items: [
                    'watch без list бесполезен на практике: клиенты сначала делают list, потом watch',
                    'apiGroups: [""] — только core (pods, services, configmaps); apps, batch, networking.k8s.io — отдельные группы',
                    'wildcard "*" в resources и verbs даёт и будущие ресурсы, включая те, что появятся в следующей версии Kubernetes',
                    'kubectl auth can-i --list --as=system:serviceaccount:ns:sa показывает полный срез прав',
                    'имперсонация (--as) требует отдельных прав impersonate на users/groups/serviceaccounts',
                  ],
                },
                {
                  type: 'note',
                  text: 'Escalation prevention: apiserver не даст создать Role с правами, которых у вас нет, и не даст сделать binding на роль, которую вы не можете bind — ошибка «attempting to grant RBAC permissions not currently held» — это защита, а не баг. Обходы существуют и называются verb escalate (на roles/clusterroles) и bind (на roles/clusterroles): фактически это admin-права, не выдавайте их «на время». Принцип: ровно те права, что нужны, и не больше — cluster-admin приложению не нужен никогда.',
                },
              ],
            },
            {
              id: 'k8-l20-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какому subject нужно дать права через ClusterRoleBinding, чтобы под мог читать узлы?',
                options: [
                  { id: 'a', text: 'kind: User — имя разработчика' },
                  { id: 'b', text: 'kind: ServiceAccount — идентичность пода' },
                  { id: 'c', text: 'kind: Pod' },
                  { id: 'd', text: 'kind: Namespace' },
                ],
                correct: ['b'],
                explanation:
                  'Под имеет идентичность ServiceAccount. Чтобы под мог читать узлы, нужно дать права ServiceAccount (kind: ServiceAccount в subject). User — для людей, Group — для групп людей.',
              },
            },
            {
              id: 'k8-l20-s4',
              title: 'Aggregated ClusterRole и встроенные роли',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В K8s есть встроенные ClusterRole — не пишите их с нуля. Плюс Aggregated ClusterRole: одна роль собирается из нескольких по label-селектору. Это стандарт для операторов (каждый добавляет свои правила).' },
                {
                  type: 'table',
                  caption: 'Встроенные ClusterRole',
                  head: ['Роль', 'Что даёт'],
                  rows: [
                    ['cluster-admin', 'Полный доступ ко всему (суперпользователь)'],
                    ['admin', 'Полный доступ в namespace, кроме RBAC/квот'],
                    ['edit', 'Изменение ресурсов в namespace (без RBAC)'],
                    ['view', 'Только чтение в namespace'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Aggregated ClusterRole',
                  code: `apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: monitoring
aggregationRule:
  clusterRoleSelectors:
    - matchLabels:
        rbac.example.com/aggregate-to-monitoring: "true"
rules: []   # заполняется автоматически из ролей с этим label
---
# Любая роль с этим label автоматически попадёт в monitoring
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: monitoring-prometheus
  labels:
    rbac.example.com/aggregate-to-monitoring: "true"
rules:
  - apiGroups: [""]
    resources: ["pods", "services", "endpoints"]
    verbs: ["get", "list", "watch"]`,
                },
                {
                  type: 'list',
                  items: [
                    'Встроенные роли: cluster-admin, admin, edit, view',
                    'cluster-admin — «бог», не давайте приложениям',
                    'view/edit/admin — на namespace, для людей',
                    'Aggregated ClusterRole — «роль из ролей», для операторов',
                    'kubectl get clusterrole — посмотреть все',
                  ],
                },
                { type: 'note', text: 'На собеседовании senior: «как оператор добавляет права, не редактируя чужие ClusterRole?» — «Aggregated ClusterRole: оператор добавляет роль с label, она автоматически попадает в агрегированную». Это архитектурный паттерн K8s.' },
                {
                  type: 'p',
                  text: 'Встроенные роли не монолитны: admin, edit и view собраны через aggregationRule из набора ролей system:aggregate-to-*. Добавляя свою роль с label rbac.authorization.k8s.io/aggregate-to-edit: "true", вы расширяете edit для всех, кто её использует, не редактируя встроенный объект. Именно так операторы добавляют свои CRD в стандартные роли, и именно так одна опечатка в label может выдать лишние права всему кластеру.',
                },
                {
                  type: 'table',
                  caption: 'Системные ClusterRole',
                  head: ['Роль', 'Назначение'],
                  rows: [
                    ['cluster-admin', 'всё, включая RBAC; только для break-glass доступа'],
                    ['admin', 'полный доступ в namespace, кроме изменения RBAC и квот'],
                    ['edit', 'чтение и запись рабочих ресурсов; умеет читать Secrets и запускать поды под любым SA'],
                    ['view', 'только чтение, без Secrets'],
                    ['system:basic-user', 'selfsubjectaccessreview — «могу ли я»'],
                    ['system:discovery', 'чтение API discovery (/api, /apis)'],
                    ['system:public-info-viewer', '/healthz и /version, доступно даже анонимам'],
                    ['system:node', 'kubelet: доступ к pods/secrets своего узла через Node authorizer'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Агрегация CRD в стандартные роли',
                  lang: 'yaml',
                  code: 'apiVersion: rbac.authorization.k8s.io/v1\nkind: ClusterRole\nmetadata:\n  name: myapp-view\n  labels:\n    rbac.authorization.k8s.io/aggregate-to-view: "true"\n    rbac.authorization.k8s.io/aggregate-to-edit: "true"\nrules:\n  - apiGroups: ["example.com"]\n    resources: ["widgets", "widgets/status"]\n    verbs: ["get", "list", "watch"]',
                },
                {
                  type: 'note',
                  text: 'Агрегация пересчитывается при изменении любой роли с нужным label — перезапуск контроллера не требуется, а kubectl get clusterrole view -o yaml покажет уже собранные правила. Никогда не агрегируйте в cluster-admin. Для GitOps используйте kubectl auth reconcile -f role.yaml: он идемпотентно приводит правила к файлу и не ломает лишние записи, в отличие от apply с удалением.',
                },
              ],
            },
            {
              id: 'k8-l20-s5',
              title: 'Проверь себя: объекты RBAC',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте объект RBAC и его назначение',
                pairs: [
                  { left: 'Role', right: 'Права в одном namespace' },
                  { left: 'ClusterRole', right: 'Права на cluster-scoped ресурсы или все namespace' },
                  { left: 'RoleBinding', right: 'Связывает роль с subject в namespace' },
                  { left: 'ClusterRoleBinding', right: 'Связывает ClusterRole с subject глобально' },
                ],
                explanation:
                  'Role — namespace. ClusterRole — кластер. RoleBinding — «связать в namespace». ClusterRoleBinding — «связать глобально». На собеседовании middle: «чем Role отличается от ClusterRole?» — «областью действия».',
              },
            },
          ],
        },
        {
          id: 'k8-l21',
          title: 'SecurityContext и Pod Security Standards',
          minutes: 35,
          steps: [
            {
              id: 'k8-l21-s1',
              title: 'securityContext в поде',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'По умолчанию под запускается с правами root и без ограничений. Это опасно: при компрометации контейнера злоумышленник получает root на хосте. securityContext позволяет ограничить процесс: non-root, read-only ФС, capabilities, seccomp.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Безопасный pod',
                  code: `spec:
  securityContext:              # на уровне пода
    runAsNonRoot: true
    runAsUser: 1000
    runAsGroup: 1000
    fsGroup: 1000
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: myapp
      image: myapp:1.4.2
      securityContext:          # на уровне контейнера
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop:
            - ALL
      volumeMounts:
        - name: tmp
          mountPath: /tmp       # writable tmp для readOnlyRootFilesystem
  volumes:
    - name: tmp
      emptyDir: {}`,
                },
                {
                  type: 'table',
                  caption: 'Что делают поля',
                  head: ['Поле', 'Что делает'],
                  rows: [
                    ['runAsNonRoot: true', 'Запрет запуска от root — под упадёт, если образ пытается'],
                    ['runAsUser: 1000', 'Запустить от конкретного UID'],
                    ['readOnlyRootFilesystem: true', 'Корневая ФС только на чтение — защита от подмены файлов'],
                    ['allowPrivilegeEscalation: false', 'Запрет sudo/setuid — нельзя повысить привилегии'],
                    ['capabilities.drop: [ALL]', 'Убрать все Linux capabilities (NET_RAW, SYS_ADMIN, ...)'],
                    ['seccompProfile: RuntimeDefault', 'Ограничить системные вызовы (защита от эксплойтов)'],
                  ],
                },
                {
                  type: 'p',
                  text: 'securityContext есть на уровне пода и на уровне контейнера, и это не дублирование, а разные вещи. На поде задаётся то, что относится ко всем контейнерам и к тому: runAsUser/runAsGroup/runAsNonRoot, fsGroup, supplementalGroups, seccompProfile, sysctls, appArmorProfile. На контейнере — то, что относится к процессу: allowPrivilegeEscalation, readOnlyRootFilesystem, capabilities, privileged, procMount, seLinuxOptions. Контейнерный уровень переопределяет подовый, а capabilities вообще существуют только в контейнере. Ошибка «поставил drop: ALL на под и ничего не изменилось» — ровно про это.',
                },
                {
                  type: 'table',
                  caption: 'Что происходит в ядре',
                  head: ['Поле', 'Эффект'],
                  rows: [
                    ['allowPrivilegeEscalation: false', 'no_new_privs=1: setuid-бинарник не поднимет привилегии; ломает sudo и часть entrypoint-скриптов'],
                    ['capabilities.drop: [ALL]', 'убирает CapEff; для порта <1024 нужен NET_BIND_SERVICE или sysctl ip_unprivileged_port_start=0'],
                    ['readOnlyRootFilesystem: true', 'корень смонтирован ro; приложение обязано писать в emptyDir, иначе падает на mkdir/логе'],
                    ['privileged: true', 'все capabilities и доступ к устройствам — фактический root на узле'],
                    ['seccompProfile: RuntimeDefault', 'фильтр syscall из runtime; Localhost — свой JSON-профиль с узла'],
                    ['fsGroup: 1000', 'том монтируется с группой 1000 и setgid; лечит permission denied на PVC'],
                    ['runAsUser: 1000', 'UID процесса; при монтировании PVC владелец файлов должен совпадать'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Ужесточённый под, который ещё и работает',
                  lang: 'yaml',
                  code: 'spec:\n  securityContext:\n    runAsNonRoot: true\n    runAsUser: 10001\n    runAsGroup: 10001\n    fsGroup: 10001\n    fsGroupChangePolicy: OnRootMismatch\n    seccompProfile:\n      type: RuntimeDefault\n    sysctls:\n      - name: net.ipv4.ip_unprivileged_port_start\n        value: "0"\n  containers:\n    - name: app\n      image: myapp:1.4.2\n      securityContext:\n        allowPrivilegeEscalation: false\n        readOnlyRootFilesystem: true\n        capabilities:\n          drop: ["ALL"]\n          add: ["NET_BIND_SERVICE"]\n      volumeMounts:\n        - { name: tmp, mountPath: /tmp }\n        - { name: cache, mountPath: /var/cache/app }',
                },
                {
                  type: 'note',
                  text: 'Проверка изнутри: kubectl exec pod -- cat /proc/1/status | grep -E "Uid|CapEff|NoNewPrivs" — CapEff 0000000000000000 это хорошо, 000001ffffffffff плохо (полный набор). Для отладки «почему не стартует» есть kubectl debug -it pod --image=busybox --target=app: ephemeral-контейнер видит процессы целевого контейнера, но не его права. User namespaces (beta в 1.33) позволят запускать «root в контейнере», который на узле не root; до их GA правило простое: runAsNonRoot плюс образ, умеющий работать от непривилегированного UID.',
                },
              ],
            },
            {
              id: 'k8-l21-s2',
              title: 'Pod Security Standards',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Проверять securityContext в каждом манифесте вручную — утомительно. Pod Security Standards (PSS) — три уровня безопасности, которые применяются к namespace целиком: Privileged, Baseline, Restricted.' },
                {
                  type: 'table',
                  caption: 'Три уровня',
                  head: ['Уровень', 'Разрешает', 'Для чего'],
                  rows: [
                    ['Privileged', 'Всё (root, hostPath, hostNetwork)', 'kube-system, CNI, мониторинг'],
                    ['Baseline', 'Обычные приложения, без root и hostNetwork', 'Большинство приложений'],
                    ['Restricted', 'Только non-root, read-only ФС, drop ALL', 'Наиболее чувствительные namespace'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Применяем Restricted к namespace',
                  code: `apiVersion: v1
kind: Namespace
metadata:
  name: production
  labels:
    pod-security.kubernetes.io/enforce: restricted    # блокирует несоответствующие
    pod-security.kubernetes.io/audit: restricted      # логирует
    pod-security.kubernetes.io/warn: restricted       # предупреждает`,
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Что проверяет Restricted',
                  code: `✓ runAsNonRoot: true
✓ allowPrivilegeEscalation: false
✓ capabilities.drop: [ALL]
✓ seccompProfile: RuntimeDefault или Localhost
✓ readOnlyRootFilesystem: true (рекомендуется)
✗ hostNetwork, hostPID, hostIPC
✗ privileged: true
✗ hostPath volumes`,
                },
                { type: 'note', text: 'PSS — это «policy enforcement» на уровне admission controller. Если namespace помечен enforce: restricted, а под не соответствует — под не запустится с ошибкой. Это защита от «забыл securityContext». На собеседовании по безопасности K8s это спрашивают.' },
                {
                  type: 'p',
                  text: 'PSA — встроенный admission-контроллер, который читает labels namespace: pod-security.kubernetes.io/enforce, audit, warn с необязательным суффиксом -version. enforce блокирует, audit пишет в audit log, warn возвращает предупреждение в ответ на kubectl apply и в events. Версия принципиальна: без -version используется latest, и после апгрейда кластера проверки ужесточаются — прод может внезапно перестать деплоиться. Фиксируйте, например, enforce-version: v1.31 и обновляйте осознанно.',
                },
                {
                  type: 'code',
                  caption: 'Глобальные дефолты и исключения через AdmissionConfiguration',
                  lang: 'yaml',
                  code: 'apiVersion: apiserver.config.k8s.io/v1\nkind: AdmissionConfiguration\nplugins:\n  - name: PodSecurity\n    configuration:\n      apiVersion: pod-security.admission.config.k8s.io/v1\n      kind: PodSecurityConfiguration\n      defaults:\n        enforce: baseline\n        enforce-version: v1.31\n        audit: restricted\n        audit-version: v1.31\n        warn: restricted\n      exemptions:\n        namespaces: [kube-system, ingress-nginx, monitoring]\n        runtimeClasses: [nvidia]',
                },
                {
                  type: 'list',
                  items: [
                    'exemptions — управляемый белый список на уровне apiserver; label enforce: privileged на namespace делает то же, но грубее и заметнее в Git',
                    'PSA проверяет только поды и шаблоны подов (Deployment, StatefulSet, Job), не проверяет уже запущенные поды и не смотрит внутрь CRD',
                    'Restricted требует: runAsNonRoot, allowPrivilegeEscalation: false, drop ALL, seccomp RuntimeDefault или Localhost, запрет hostPath/hostNetwork/hostPID/hostIPC/hostPorts/privileged, capabilities только NET_BIND_SERVICE',
                    'Baseline запрещает privileged, hostNetwork/PID/IPC, hostPath, опасные capabilities, нестандартный procMount и sysctls вне белого списка',
                    'kubectl label --dry-run=server ns X pod-security.kubernetes.io/enforce=restricted покажет, что сломается, ничего не меняя',
                  ],
                },
                {
                  type: 'note',
                  text: 'Разделяйте PSS и PSA: PSS — это набор требований (документация и три профиля), PSA — механизм их применения. Проверка «а подходит ли workload» без кластера: kubectl apply --dry-run=server в namespace с нужными labels — самый быстрый способ увидеть реальные нарушения, включая те, что не видны в securityContext (например, отсутствие seccomp-профиля в самом образе).',
                },
              ],
            },
            {
              id: 'k8-l21-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в securityContext ставится readOnlyRootFilesystem: true?',
                options: [
                  { id: 'a', text: 'Ускоряет чтение файлов' },
                  { id: 'b', text: 'Запрещает приложению изменять файлы в контейнере — защита от подмены' },
                  { id: 'c', text: 'Уменьшает размер образа' },
                  { id: 'd', text: 'Это требование Kubernetes' },
                ],
                correct: ['b'],
                explanation:
                  'Если корневая ФС только на чтение, злоумышленник не сможет подменить бинарник, дописать скрипт в PATH, установить бэкдор. Для временных файлов — отдельный emptyDir на /tmp. Одна из самых эффективных мер защиты.',
              },
            },
            {
              id: 'k8-l21-s4',
              title: 'Проверь себя: PSS',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте уровень PSS и его требования',
                pairs: [
                  { left: 'Privileged', right: 'Разрешает всё (root, hostPath)' },
                  { left: 'Baseline', right: 'Без root и hostNetwork' },
                  { left: 'Restricted', right: 'Non-root, read-only ФС, drop ALL' },
                  { left: 'enforce', right: 'Блокирует поды, не соответствующие уровню' },
                ],
                explanation:
                  'Privileged — всё. Baseline — обычные приложения. Restricted — максимально строго. enforce — «блокировать», audit — «логировать», warn — «предупреждать». На собеседовании middle: «какой уровень для прода?» — «Baseline или Restricted, в зависимости от чувствительности».',
              },
            },
            {
              id: 'k8-l21-s5',
              title: 'Применяем Restricted на практике',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда namespace помечен enforce: restricted, все новые поды проверяются на соответствие. Проблема: старые поды остаются работать (PSS не пересматривает существующие). Плюс: некоторые приложения требуют root — их надо явно вынести в отдельный namespace с Baseline.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка соответствия PSS',
                  code: `# Посмотреть, какие label у namespace
kubectl get ns production --show-labels

# Проверить, какие поды нарушают restricted
kubectl label --dry-run=server --overwrite ns production \\
  pod-security.kubernetes.io/enforce=restricted
# Выведет предупреждения, если есть несоответствия

# Временно ослабить для конкретного namespace (не для прода!)
kubectl label ns legacy-app \\
  pod-security.kubernetes.io/enforce=privileged \\
  --overwrite

# Проверить, какие capabilities и UID у пода
kubectl get pod myapp -o jsonpath='{.spec.securityContext}'
kubectl get pod myapp -o jsonpath='{.spec.containers[0].securityContext}'`,
                },
                {
                  type: 'list',
                  items: [
                    'PSS применяется к новым подам — старые продолжают работать',
                    'Временно ослабить для legacy — label на namespace',
                    'Не все приложения работают под Restricted (нужен root) — вынести в отдельный namespace',
                    'kubectl label --dry-run=server — «что будет, если применить»',
                    'PSS + NetworkPolicy + RBAC — тройка безопасности K8s',
                  ],
                },
                { type: 'note', text: 'На собеседовании senior: «как внедрить PSS в существующий кластер?» — «сначала audit/warn на всех namespace (не блокирует), потом enforce по одному namespace, начиная с новых; для legacy — отдельный namespace с Baseline». Миграция PSS — это процесс, а не «включили restricted везде».' },
                {
                  type: 'p',
                  text: 'PSS отвечает на вопрос «безопасен ли под», но не на «есть ли у Deployment requests и limits», «проставлен ли label team», «не из docker.io ли образ», «не старше ли 90 дней база». Это делает policy engine. Kyverno — политики на YAML (validate/mutate/generate), без Rego. OPA Gatekeeper — ConstraintTemplate на Rego плюс Constraint. ValidatingAdmissionPolicy (CEL, GA с 1.30) — встроенный в apiserver вариант без внешнего контроллера, но только validate: mutate в нём пока в alpha.',
                },
                {
                  type: 'code',
                  caption: 'Kyverno: обязательные requests',
                  lang: 'yaml',
                  code: 'apiVersion: kyverno.io/v1\nkind: ClusterPolicy\nmetadata:\n  name: require-resources\nspec:\n  validationFailureAction: Enforce      # Audit | Enforce\n  background: true\n  rules:\n    - name: check-requests\n      match:\n        any:\n          - resources:\n              kinds: [Deployment, StatefulSet, DaemonSet]\n      validate:\n        message: "requests.cpu и requests.memory обязательны"\n        pattern:\n          spec:\n            template:\n              spec:\n                containers:\n                  - resources:\n                      requests:\n                        cpu: "?*"\n                        memory: "?*"',
                },
                {
                  type: 'table',
                  caption: 'Чем отличаются движки политик',
                  head: ['Движок', 'Язык', 'Mutate', 'Где работает'],
                  rows: [
                    ['PSA / PSS', 'labels namespace', 'нет', 'встроен в apiserver'],
                    ['Kyverno', 'YAML + JMESPath', 'да (mutate, generate)', 'внешний контроллер'],
                    ['OPA Gatekeeper', 'Rego', 'да (через mutations)', 'внешний контроллер'],
                    ['ValidatingAdmissionPolicy', 'CEL', 'нет (MutatingAdmissionPolicy в alpha)', 'встроен в apiserver'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Внедрение: год в Audit (policy reports дают топ-10 нарушений), затем выборочный Enforce на новых namespace, затем Enforce везде, кроме списка исключений с владельцем и датой снятия. Исключения в Kyverno — PolicyException, и в Git они должны лежать отдельным файлом с датой истечения, иначе «временные» исключения живут годами. Механическая проверка в CI: kubectl apply --dry-run=server плюс kyverno apply policies/ --resource rendered.yaml на отрендеренных манифестах.',
                },
              ],
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m4 — Helm и Kustomize (было k8-m8 + k8-m9, без дубля k8-l22)
    // ─────────────────────────────────────────────
    {
      id: 'k8-a-m4',
      title: 'Helm и Kustomize',
      lessons: [
        {
          id: 'k8-l26',
          title: 'Зачем нужен Helm и структура чарта',
          minutes: 30,
          steps: [
            {
              id: 'k8-l26-s1',
              title: 'Проблема без Helm',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Приложение в K8s — это не один YAML, а 5–10 (Deployment, Service, Ingress, ConfigMap, Secret, HPA). Для 3 окружений (dev, staging, prod) это 30 файлов с почти одинаковым содержимым. Helm упаковывает всё в chart с параметризацией через values.yaml.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Структура чарта',
                  code: `mychart/
├── Chart.yaml          # имя, версия, зависимости
├── values.yaml         # значения по умолчанию
├── templates/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   └── _helpers.tpl    # вспомогательные шаблоны
└── charts/             # subcharts (зависимости)`,
                },
                { type: 'note', text: 'Helm — де-факто стандарт для установки сторонних приложений (nginx-ingress, cert-manager, prometheus). Публичные чарты лежат в Artifact Hub. На собеседовании DevOps: «как ставите ingress-nginx?» — ответ «helm install».' },
                {
                  type: 'p',
                  text: 'Помимо Chart.yaml, values.yaml и templates/ в зрелом чарте есть: crds/ (устанавливаются один раз и не шаблонизируются), charts/ (распакованные subcharts), tests/ (проверки для helm test), .helmignore, values.schema.json (валидация values по JSON Schema — ловит replicaCount: "3" и забытый image.repository), README.md и NOTES.txt, который печатается после install/upgrade и обычно содержит «как получить пароль и порт». Отсутствие этих файлов — главный признак чарта, который через полгода никто не сможет обновить.',
                },
                {
                  type: 'code',
                  caption: 'Структура production-чарта',
                  lang: 'text',
                  code: 'mychart/\n├── Chart.yaml\n├── Chart.lock              # зафиксированные версии зависимостей\n├── values.yaml\n├── values.schema.json      # валидация values\n├── .helmignore\n├── NOTES.txt\n├── crds/\n│   └── widget-crd.yaml     # не шаблонизируется, не обновляется\n├── templates/\n│   ├── _helpers.tpl\n│   ├── deployment.yaml\n│   ├── configmap.yaml\n│   ├── NOTES.txt\n│   ├── hooks/pre-upgrade-job.yaml\n│   └── tests/test-connection.yaml\n└── charts/\n    └── postgresql-15.5.0.tgz',
                },
                {
                  type: 'list',
                  items: [
                    'crds/ не обновляются при upgrade: апгрейд CRD — отдельный, опасный шаг, который может удалить данные',
                    'hooks (pre-install, post-install, pre-upgrade, pre-rollback, post-delete, test) — обычные объекты с аннотацией helm.sh/hook; они не входят в релиз и не удаляются uninstall-ом без hook-delete-policy',
                    'type: library не устанавливается, а даёт шаблоны — способ переиспользовать _helpers между чартами',
                    'helm test запускает поды из templates/tests с аннотацией helm.sh/hook: test',
                    'values.schema.json проверяется до рендеринга, ошибка выглядит как «values don\'t meet the specifications of the schema(s)», и это лучший способ поймать опечатки в CI',
                  ],
                },
                {
                  type: 'note',
                  text: 'Почему это важно для сравнения с Kustomize: Helm несёт «упаковку» (зависимости, схему values, hooks, историю ревизий), а не только шаблонизацию. Kustomize не умеет ни hooks, ни зависимостей — и это не недостаток, а граница применимости: чарт нужен, когда артефакт распространяется, оверлей — когда артефакт живёт в вашем репозитории.',
                },
              ],
            },
            {
              id: 'k8-l26-s2',
              title: 'Проверь себя: Chart.yaml',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен файл `Chart.yaml` в Helm-чарте?',
                options: [
                  { id: 'a', text: 'Хранит секреты приложения' },
                  { id: 'b', text: 'Содержит метаданные: имя чарта, версию, описание, зависимости' },
                  { id: 'c', text: 'Описывает Deployment' },
                  { id: 'd', text: 'Это конфиг для kubectl' },
                ],
                correct: ['b'],
                explanation: 'Chart.yaml — «паспорт» чарта: name, version, appVersion, dependencies. Без него Helm не поймёт, что это чарт. values.yaml — параметры, templates/ — манифесты.',
              },
            },
            {
              id: 'k8-l26-s3',
              title: 'Chart.yaml на практике',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Полный Chart.yaml',
                  code: `apiVersion: v2                      # Helm 3
name: myapp
description: My application chart
version: 1.4.2                      # версия чарта (меняется при изменении шаблонов)
appVersion: "1.4.0"                 # версия приложения (меняется при деплое)
type: application                    # application | library
kubeVersion: ">=1.27.0"             # минимальная версия K8s
keywords: [web, api]
home: https://github.com/myorg/myapp
sources:
  - https://github.com/myorg/myapp
maintainers:
  - name: Platform Team
    email: platform@myorg.com
dependencies:
  - name: postgresql
    version: "~> 15.0"
    repository: https://charts.bitnami.com/bitnami
    condition: postgresql.enabled`,
                },
                {
                  type: 'list',
                  items: [
                    'apiVersion: v2 — обязателен для Helm 3',
                    'version — SEMVER версия чарта (не приложения!)',
                    'appVersion — версия приложения (то, что в Docker-образе)',
                    'type: application — обычный чарт; library — общий набор шаблонов',
                    'kubeVersion — минимальная версия K8s',
                    'dependencies — subcharts (зависимости, ставятся вместе)',
                  ],
                },
                { type: 'note', text: 'На собеседовании junior/middle DevOps: «чем version отличается от appVersion?» — «version — версия чарта (шаблонов), appVersion — версия приложения (образа)». При смене образа меняем appVersion, при изменении шаблона — version. Классический вопрос.' },
                {
                  type: 'p',
                  text: 'dependencies в Chart.yaml плюс Chart.lock — это аналог lock-файла пакетного менеджера. condition включает и выключает subchart из values (postgresql.enabled: false), tags — групповые переключатели, alias позволяет поставить один чарт дважды (два Redis: cache и queue), import-values «протаскивает» часть values дочернего чарта в родительский. Без Chart.lock диапазон версий вида ~> 15.0 в проде означает «что-нибудь совместимое», то есть невоспроизводимый деплой.',
                },
                {
                  type: 'code',
                  caption: 'Зависимости: точные версии, condition, alias',
                  lang: 'yaml',
                  code: 'dependencies:\n  - name: postgresql\n    version: "15.5.0"                        # точная версия = воспроизводимость\n    repository: oci://registry-1.docker.io/bitnamicharts\n    condition: postgresql.enabled\n    tags: [database]\n  - name: redis\n    alias: cache                             # второй экземпляр чарта\n    version: "19.6.0"\n    repository: https://charts.bitnami.com/bitnami\n    condition: cache.enabled\n    import-values:\n      - child: master.servicePort\n        parent: cache.servicePort',
                },
                {
                  type: 'list',
                  items: [
                    'helm dependency update ./mychart — скачать и записать Chart.lock; helm dependency build — восстановить ровно по lock-файлу (для CI)',
                    'helm dependency list ./mychart показывает несоответствия версий до установки',
                    'version — SemVer чарта, участвует в OCI-теге и в зависимостях; appVersion — свободная строка, влияет только на labels и аннотации',
                    'kubeVersion: ">=1.27.0-0" — суффикс -0 включает pre-release версии кластера, без него они не считаются подходящими',
                    'apiVersion: v2 обязателен для Helm 3; type: library нельзя установить, но можно подключить как зависимость',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: «чем version отличается от appVersion?» — «version — версия чарта (шаблонов и дефолтов), appVersion — версия приложения в образе; при смене образа меняют appVersion, при изменении шаблонов — version». Практическое следствие: appVersion не влияет ни на что, кроме метки app.kubernetes.io/version, поэтому «забыл поднять version» в GitOps-репозитории означает, что Helm не увидит изменений чарта в OCI.',
                },
              ],
            },
            {
              id: 'k8-l26-s4',
              title: 'Установка сторонних чартов',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Публичные чарты',
                  code: `# Добавить репозиторий
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx

# Обновить индекс
helm repo update

# Найти чарт
helm search repo nginx
helm search hub prometheus   # поиск по Artifact Hub

# Посмотреть values по умолчанию
helm show values bitnami/postgresql

# Установить сторонний чарт
helm install postgres bitnami/postgresql -n db --set auth.password=secret`,
                },
                { type: 'note', text: 'Artifact Hub (artifacthub.io) — центральный поисковик чартов. Для продакшена: ставьте популярные чарты (bitnami, ingress-nginx, cert-manager, prometheus-community). Свои — публикуйте в OCI-registry (ghcr.io, ECR).' },
                {
                  type: 'p',
                  text: 'Порядок безопасной установки чужого чарта: зафиксировать версию, прочитать values и CRD, отрендерить и просмотреть diff, и только потом ставить. helm install без --version берёт последнюю версию — в CI это гарантированный дрейф между окружениями. Для офлайн-установки и воспроизводимости чарт вендорят: helm pull --untar и коммит в свой репозиторий, тогда апгрейд — осознанное изменение, а не подарок от мейнтейнера.',
                },
                {
                  type: 'code',
                  caption: 'Воспроизводимая установка стороннего чарта',
                  lang: 'bash',
                  code: 'helm repo add bitnami https://charts.bitnami.com/bitnami\nhelm repo update\n\n# 1. Зафиксировать версию и сохранить дефолты для диффа\nhelm show values bitnami/postgresql --version 15.5.0 > pg-defaults.yaml\nhelm show crds bitnami/postgresql --version 15.5.0 | less\n\n# 2. Отрендерить и сравнить с кластером\nhelm template pg bitnami/postgresql --version 15.5.0 \\\n  -f pg-values.yaml --namespace db > rendered.yaml\nkubectl diff -f rendered.yaml\n\n# 3. Установить идемпотентно и безопасно\nhelm upgrade --install pg bitnami/postgresql \\\n  --version 15.5.0 --namespace db --create-namespace \\\n  -f pg-values.yaml --atomic --wait --timeout 10m',
                },
                {
                  type: 'table',
                  caption: 'Приоритет источников values (от слабого к сильному)',
                  head: ['Источник', 'Особенность'],
                  rows: [
                    ['values.yaml чарта', 'база, её нельзя потерять при апгрейде'],
                    ['-f values.yaml (и вложенные в subchart)', 'мержится поверх, массивы заменяются целиком'],
                    ['--set / --set-string / --set-file / --set-json', 'наивысший приоритет; --set-string для тегов и паролей'],
                    ['--reuse-values', 'подмешивает values прошлого релиза и пропускает изменения дефолтов чарта — обычно не нужен'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Провенанс: helm verify chart.tgz и --verify проверяют PGP-подпись из классического репозитория; для OCI чаще используют cosign verify. Без проверки подписи вы ставите в кластер код из интернета с правом создавать ClusterRole — это полноценный supply-chain риск. И помните: helm uninstall не удаляет PVC, созданные чартом, и не откатывает CRD.',
                },
              ],
            },
            {
              id: 'k8-l26-s5',
              title: 'Проверь себя: репозитории',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду Helm и её действие',
                pairs: [
                  { left: 'helm repo add', right: 'Подключить репозиторий чартов' },
                  { left: 'helm search repo', right: 'Найти чарт в подключённых репозиториях' },
                  { left: 'helm show values', right: 'Показать values по умолчанию' },
                  { left: 'helm install', right: 'Установить чарт в кластер' },
                ],
                explanation: 'repo add — подключить. search repo — найти. show values — посмотреть параметры. install — установить. Ещё важны: helm upgrade (обновить), helm list (список релизов), helm uninstall (удалить).',
              },
            },
          ],
        },
        {
          id: 'k8-l27',
          title: 'Шаблонизация в Helm',
          minutes: 35,
          steps: [
            {
              id: 'k8-l27-s1',
              title: 'Go templates и .Values',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'values.yaml',
                  code: `replicaCount: 3

image:
  repository: ghcr.io/myorg/myapp
  tag: "1.4.2"

service:
  port: 80`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'templates/deployment.yaml',
                  code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-app
spec:
  replicas: {{ .Values.replicaCount }}
  template:
    spec:
      containers:
        - name: app
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: {{ .Values.service.port }}`,
                },
                {
                  type: 'list',
                  items: [
                    '.Values — доступ к values.yaml (и переопределениям)',
                    '.Release.Name — имя релиза (задаётся при helm install my-release)',
                    '.Chart.Name / .Chart.Version — из Chart.yaml',
                    '.Capabilities.KubeVersion — версия кластера (для условий)',
                    '{{- ... }} — обрезка пробелов слева, {{ ... -}} — справа',
                  ],
                },
                {
                  type: 'p',
                  text: 'Точка в шаблоне — текущий контекст. На верхнем уровне это объект с .Values, .Release (Name, Namespace, IsInstall, IsUpgrade, Revision, Service), .Chart (Name, Version, AppVersion, Annotations), .Capabilities (KubeVersion, APIVersions, HelmVersion), .Files и .Template. Внутри range и with точка меняется, поэтому корень доступен только как $. Половина багов «поле пустое» — это .Release.Name внутри range, где контекст уже другой.',
                },
                {
                  type: 'code',
                  caption: 'required, default и toYaml с nindent',
                  lang: 'yaml',
                  code: 'spec:\n  replicas: {{ .Values.replicaCount }}\n  template:\n    spec:\n      containers:\n        - name: {{ .Chart.Name }}\n          image: \'{{ required "image.repository обязателен" .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}\'\n          env:\n            {{- toYaml .Values.env | nindent 12 }}\n          resources:\n            {{- toYaml .Values.resources | nindent 12 }}',
                },
                {
                  type: 'table',
                  caption: 'Функции, которые нужны каждый день',
                  head: ['Функция', 'Зачем'],
                  rows: [
                    ['required "msg" .Values.x', 'упасть с понятной ошибкой вместо пустого поля'],
                    ['default .Chart.AppVersion .Values.image.tag', 'значение по умолчанию, если ключ пуст'],
                    ['toYaml + nindent N', 'вставить блок YAML с отступом'],
                    ['quote / squote', 'принудительно строка в кавычках'],
                    ['tpl "{{ .Values.x }}" .', 'выполнить строку как шаблон (шаблоны в values)'],
                    ['lookup "v1" "Secret" ns name', 'прочитать кластер; ломает детерминизм GitOps'],
                    ['sha256sum', 'checksum-аннотация для рестарта при изменении ConfigMap'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Типизация — источник половины проблем. YAML-значение 1.20 без кавычек станет числом 1.2, и тег образа превратится в 1.2; on и yes в YAML 1.1 — boolean. Правило: теги, пароли, версии и строки с ведущими нулями — через | quote или --set-string, а порты и реплики — наоборот, без кавычек, иначе API отвергнет строку в int-поле. values.schema.json ловит это до рендеринга, но схему надо писать и поддерживать.',
                },
              ],
            },
            {
              id: 'k8-l27-s2',
              title: 'Условия и циклы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Условия (if) и циклы (range)',
                  code: `{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ .Release.Name }}-ingress
spec:
  rules:
    - host: {{ .Values.ingress.host }}
{{- end }}

env:
{{- range $key, $value := .Values.env }}
  - name: {{ $key }}
    value: {{ $value | quote }}
{{- end }}`,
                },
                { type: 'note', text: '`| quote` — обернуть значение в кавычки. Важно для строк, которые могут выглядеть как числа или boolean (например, `"true"` без кавычек станет boolean true и сломает env).' },
                {
                  type: 'p',
                  text: 'if проверяет «пустоту»: false, 0, пустая строка, nil, пустой список или словарь — ложь. with дополнительно меняет контекст, что удобно для опциональных блоков (не нужно повторять .Values.ingress.className). range по списку даёт индекс и значение, по словарю — ключ и значение, причём порядок ключей словаря не гарантирован: без сортировки каждый рендер даёт разный YAML, и GitOps-контроллер видит бесконечный diff.',
                },
                {
                  type: 'code',
                  caption: 'with, вложенный range и $. для корневого контекста',
                  lang: 'yaml',
                  code: '{{- if .Values.ingress.enabled }}\napiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: {{ include "myapp.fullname" . }}\nspec:\n  {{- with .Values.ingress.className }}\n  ingressClassName: {{ . }}\n  {{- end }}\n  rules:\n    {{- range .Values.ingress.hosts }}\n    - host: {{ .host | quote }}\n      http:\n        paths:\n          {{- range .paths }}\n          - path: {{ .path }}\n            pathType: {{ .pathType | default "Prefix" }}\n            backend:\n              service:\n                name: {{ $.Release.Name }}-{{ $.Values.service.name }}\n                port:\n                  number: {{ $.Values.service.port }}\n          {{- end }}\n    {{- end }}\n{{- end }}',
                },
                {
                  type: 'list',
                  items: [
                    '$ — корневой контекст внутри range и with; без него .Release.Name недоступен',
                    'and и or вычисляются с коротким замыканием, eq/ne/lt/gt — сравнение, ternary "да" "нет" .Values.x — тернарный оператор',
                    'hasKey .Values "ingress" — проверка наличия ключа без паники на nil',
                    'keys .Values.env | sortAlpha — стабильный порядок для range по словарю',
                    'semverCompare ">=1.25-0" .Capabilities.KubeVersion.Version — версионные ветки шаблона',
                    '{{- и -}} обрезают пробелы и переводы строк: без них в отрендеренном YAML появляются пустые строки и ломается отступ',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка детерминизма: helm template дважды с одними и теми же values должен давать байт-в-байт одинаковый результат (diff пустой). Если нет — почти всегда несортированный range по словарю или lookup. Это же требование лежит в основе ArgoCD/Flux: нестабильный рендер превращается в постоянный OutOfSync.',
                },
              ],
            },
            {
              id: 'k8-l27-s3',
              title: 'Проверь себя: синтаксис',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как в шаблоне Helm обратиться к параметру `replicaCount` из values.yaml?',
                accepted: ['{{ .Values.replicaCount }}', '{{.Values.replicaCount}}', '.Values.replicaCount'],
                placeholder: '{{ ... }}',
                hint: 'Точка, Values, точка, имя',
                explanation: '{{ .Values.replicaCount }} — стандартный доступ. Точка в начале означает "текущий контекст", Values — корневой объект с values.yaml.',
              },
            },
            {
              id: 'k8-l27-s4',
              title: '_helpers.tpl и named templates',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Чтобы не дублировать одинаковые фрагменты (лейблы, имя, селекторы), в Helm используют named templates — функции в `_helpers.tpl`. Их вызывают через `include "имя" .`. Это стандарт для production-чартов.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'templates/_helpers.tpl',
                  code: `{{- define "myapp.name" -}}
{{ .Release.Name }}-{{ .Chart.Name }}
{{- end -}}

{{- define "myapp.labels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Использование в deployment.yaml',
                  code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "myapp.name" . }}
  labels:
    {{- include "myapp.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app.kubernetes.io/name: {{ .Chart.Name }}
      app.kubernetes.io/instance: {{ .Release.Name }}
  template:
    metadata:
      labels:
        {{- include "myapp.labels" . | nindent 8 }}`,
                },
                {
                  type: 'list',
                  items: [
                    'define "имя" — объявить шаблон',
                    'include "имя" . — вызвать шаблон (с текущим контекстом)',
                    'nindent N — добавить N пробелов перед каждой строкой',
                    'indent N — добавить N пробелов (без перевода строки в начале)',
                    'tpl — выполнить строку как шаблон (для динамических значений)',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle DevOps: «как избежать дублирования labels в Helm?» — «_helpers.tpl + include + nindent». «Чем include отличается от template?» — «include возвращает строку (можно применить pipe), template — нет». Это классический вопрос.' },
                {
                  type: 'p',
                  text: 'Канонический набор из helm create: <chart>.name, <chart>.fullname (с обрезкой до 63 символов — лимит DNS-label), <chart>.chart, <chart>.labels, <chart>.selectorLabels, <chart>.serviceAccountName. fullname должен быть детерминированным и учитывать .Release.Name, иначе два релиза одного чарта в namespace перезапишут друг друга. selectorLabels менять после установки нельзя: поле selector в Deployment иммутабельно, и upgrade упадёт.',
                },
                {
                  type: 'code',
                  caption: 'templates/_helpers.tpl: fullname с обрезкой',
                  lang: 'yaml',
                  code: '{{- define "myapp.name" -}}\n{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}\n{{- end -}}\n\n{{- define "myapp.fullname" -}}\n{{- if .Values.fullnameOverride }}\n{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}\n{{- else }}\n{{- $name := default .Chart.Name .Values.nameOverride }}\n{{- if contains $name .Release.Name }}\n{{- .Release.Name | trunc 63 | trimSuffix "-" }}\n{{- else }}\n{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}\n{{- end }}\n{{- end }}\n{{- end }}\n\n{{- define "myapp.selectorLabels" -}}\napp.kubernetes.io/name: {{ include "myapp.name" . }}\napp.kubernetes.io/instance: {{ .Release.Name }}\n{{- end }}',
                },
                {
                  type: 'code',
                  caption: 'checksum/config: рестарт пода при изменении ConfigMap',
                  lang: 'yaml',
                  code: 'spec:\n  template:\n    metadata:\n      annotations:\n        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}\n        checksum/secret: {{ include (print $.Template.BasePath "/secret.yaml") . | sha256sum }}',
                },
                {
                  type: 'note',
                  text: 'include возвращает строку, поэтому его можно прогонять через pipe (nindent, sha256sum, fromYaml); template печатает результат сразу и в pipe не годится — отсюда классический вопрос. Имена шаблонов глобальны в пределах релиза: префиксуйте их именем чарта, иначе subchart с define "labels" тихо перезапишет ваш helper. nindent N — перевод строки плюс N пробелов, indent N — только N пробелов.',
                },
              ],
            },
            {
              id: 'k8-l27-s5',
              title: 'Проверь себя: helpers',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте функцию Helm и её действие',
                pairs: [
                  { left: 'define', right: 'Объявить named template в _helpers.tpl' },
                  { left: 'include', right: 'Вызвать шаблон, вернуть строку (можно pipe)' },
                  { left: 'nindent', right: 'Добавить N пробелов к каждой строке' },
                  { left: 'quote', right: 'Обернуть значение в кавычки' },
                ],
                explanation: 'define — объявить. include — вызвать. nindent — отступ. quote — кавычки. Без nindent вложенные labels «съедут» и YAML станет невалидным. Это самая частая ошибка при написании чартов.',
              },
            },
          ],
        },
        {
          id: 'k8-l28',
          title: 'Управление релизами (install, upgrade, rollback)',
          minutes: 30,
          steps: [
            {
              id: 'k8-l28-s1',
              title: 'Основные команды',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Жизненный цикл релиза',
                  code: '# Установка из локальной папки\nhelm install myapp ./mychart -n production --create-namespace\n\n# С override values\nhelm install myapp ./mychart -n production \\\n  --set image.tag=1.4.3 \\\n  -f prod-values.yaml\n\n# Обновление\nhelm upgrade myapp ./mychart -n production -f prod-values.yaml\n\n# Install or upgrade (идемпотентно — для CI)\nhelm upgrade --install myapp ./mychart -n production\n\n# История и откат\nhelm history myapp -n production\nhelm rollback myapp 1 -n production\n\n# Удаление\nhelm uninstall myapp -n production',
                },
                {
                  type: 'list',
                  items: [
                    'helm install — первый деплой',
                    'helm upgrade — обновление (создаёт новую ревизию)',
                    'helm upgrade --install — идемпотентно, для CI',
                    'helm rollback N — откат к ревизии N',
                    'helm template — отрендерить YAML без установки (для отладки)',
                    'helm diff upgrade — показать, что изменится (плагин)',
                  ],
                },
                { type: 'note', text: 'Helm хранит историю ревизий (по умолчанию 10) в Secret-ах в namespace. `helm rollback` — это не "откат состояния", а деплой старой ревизии. Kubernetes делает rolling update до предыдущей версии.' },
                {
                  type: 'p',
                  text: 'helm upgrade без --wait возвращает успех, как только объекты отправлены в API, хотя поды могут ещё не запуститься. --wait ждёт Ready для Deployment, StatefulSet и DaemonSet, --wait-for-jobs добавляет Job-ы, а --atomic = --wait плюс автоматический rollback при ошибке. --timeout по умолчанию 5m: для миграций БД и прогрева кэшей ставьте 10–15m, иначе атомарный откат сработает на нормально долгом старте и вы получите «успешный» откат вместо успешного деплоя.',
                },
                {
                  type: 'code',
                  caption: 'Идемпотентный деплой в CI',
                  lang: 'bash',
                  code: 'helm upgrade --install myapp ./mychart -n production \\\n  --history-max 20 --atomic --wait --timeout 15m \\\n  -f values-prod.yaml --set image.tag="$GIT_SHA"\n\nhelm status myapp -n production\nhelm history myapp -n production --max 5\nhelm get values myapp -n production                    # что реально применено\nhelm get manifest myapp -n production | kubectl diff -f -',
                },
                {
                  type: 'table',
                  caption: 'Флаги, которые меняют поведение релиза',
                  head: ['Флаг', 'Эффект'],
                  rows: [
                    ['--atomic', 'wait плюс rollback при провале'],
                    ['--cleanup-on-fail', 'удалить ресурсы, созданные в неудачной попытке'],
                    ['--reuse-values', 'взять values прошлого релиза (риск дрейфа и пропуска новых дефолтов)'],
                    ['--reset-values', 'вернуться к дефолтам чарта, игнорируя прошлые values'],
                    ['--force', 'заменить ресурс при конфликте иммутабельности (опасно для StatefulSet)'],
                    ['--take-ownership', 'забрать объект, созданный вне Helm (3.17+)'],
                    ['--keep-history', 'uninstall оставляет историю со статусом uninstalled'],
                  ],
                },
                {
                  type: 'note',
                  text: 'История хранится в Secret вида sh.helm.release.v1.<name>.v<revision> в namespace релиза (внутри base64 плюс gzip манифест и values). Следствия: кто читает Secrets в namespace — видит и values с паролями; --history-max ограничивает рост; HELM_DRIVER=secrets|configmap|sql меняет место хранения. helm rollback не «откатывает состояние», а создаёт новую ревизию из старого манифеста и применяет её как обычный upgrade.',
                },
              ],
            },
            {
              id: 'k8-l28-s2',
              title: 'Проверь себя: команды',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду Helm и её действие',
                pairs: [
                  { left: 'helm install', right: 'Первый деплой чарта' },
                  { left: 'helm upgrade', right: 'Обновление с созданием новой ревизии' },
                  { left: 'helm rollback', right: 'Откат к предыдущей ревизии' },
                  { left: 'helm template', right: 'Отрендерить YAML без установки' },
                ],
                explanation: 'install — первый раз. upgrade — обновление. rollback — откат. template — "сухой прогон" для отладки шаблонов (часто с --debug).',
              },
            },
            {
              id: 'k8-l28-s3',
              title: 'helm template и helm diff',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Перед helm upgrade полезно увидеть, что изменится. `helm template` рендерит YAML (без деплоя), `helm diff upgrade` (плагин) показывает diff с текущим состоянием кластера. Это обязательно в CI перед apply.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сухой прогон',
                  code: '# Отрендерить YAML с values\nhelm template myapp ./mychart -f prod-values.yaml > rendered.yaml\n\n# То же, но с реальными values из кластера (учёт --set из прошлого релиза)\nhelm template myapp ./mychart -n production --debug > rendered.yaml\n\n# Diff между текущим релизом и новым (нужен плагин helm-diff)\nhelm plugin install https://github.com/databus23/helm-diff\nhelm diff upgrade myapp ./mychart -n production -f prod-values.yaml\n\n# Lint чарта (проверка синтаксиса и практик)\nhelm lint ./mychart',
                },
                {
                  type: 'list',
                  items: [
                    'helm template — «что получится из шаблонов»',
                    '--debug — вывести финальные values (с учётом всех override)',
                    'helm diff upgrade — «что изменится в кластере»',
                    'helm lint — синтаксис и best practices',
                    'helm install --dry-run --debug — полный dry-run деплоя',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle DevOps: «как безопасно обновить Helm-релиз?» — «helm diff upgrade → посмотреть diff → helm upgrade». «Что делать, если что-то пошло не так?» — «helm rollback N». Без diff — как «git push --force» в прод.' },
                {
                  type: 'p',
                  text: 'Перед upgrade нужны три разных проверки, и падение на каждой означает своё. helm template и helm lint ловят сломанный шаблон и невалидный YAML. helm diff upgrade показывает, что именно изменится в кластере — включая удаления, которых вы не ожидали. kubectl apply --dry-run=server прогоняет манифест через admission (PSA, вебхуки) и API-валидацию, то есть отвечает «а кластер это вообще примет». Политические проверки (Kyverno, conftest) идут четвёртым слоем.',
                },
                {
                  type: 'code',
                  caption: 'CI-гейт перед продом',
                  lang: 'bash',
                  code: 'set -euo pipefail\nhelm lint ./mychart --strict\nhelm template myapp ./mychart -n production -f values-prod.yaml \\\n  --kube-version 1.31.0 \\\n  --api-versions networking.k8s.io/v1/Ingress > rendered.yaml\nkubectl apply --dry-run=server -f rendered.yaml\nhelm diff upgrade myapp ./mychart -n production \\\n  -f values-prod.yaml --detailed-exitcode\nkyverno apply policies/ --resource rendered.yaml',
                },
                {
                  type: 'list',
                  items: [
                    '--kube-version и --api-versions эмулируют Capabilities, чтобы условия шаблона не срабатывали на API, которых в целевом кластере нет',
                    'helm template --show-only templates/deployment.yaml — быстрый рендер одного файла для отладки',
                    'helm unittest (плагин) — юнит-тесты helpers и условий прямо в чарте',
                    'kubectl diff -f rendered.yaml — серверный diff, точнее текстового, и возвращает 1 при отличиях',
                    'дополнительный гейт: в рендере не должно быть :latest, imagePullPolicy: Always в проде и пустых resources',
                  ],
                },
                {
                  type: 'note',
                  text: 'Дисциплина diff — это не бюрократия: helm upgrade без предварительного diff в проде эквивалентен git push --force в main. Отдельно проверяйте удаления: если в diff появилось удаление PVC, Secret или CRD — останавливайтесь и разбирайтесь, потому что Helm честно удалит всё, что исчезло из шаблона. И фиксируйте exit code diff-а в скрипте, иначе упавшая проверка не остановит пайплайн.',
                },
              ],
            },
            {
              id: 'k8-l28-s4',
              title: 'Проверь себя: безопасное обновление',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая команда покажет, что изменится в кластере при `helm upgrade`, без самого обновления?',
                options: [
                  { id: 'a', text: 'helm install --dry-run' },
                  { id: 'b', text: 'helm diff upgrade (плагин) или helm template + ручное сравнение' },
                  { id: 'c', text: 'helm history' },
                  { id: 'd', text: 'kubectl get all' },
                ],
                correct: ['b'],
                explanation:
                  'helm diff upgrade (плагин) показывает diff между текущим релизом и новым — «что изменится». Альтернатива — helm template (отрендерить YAML) и сравнить с kubectl get -o yaml. helm history — список ревизий, не diff.',
              },
            },
            {
              id: 'k8-l28-s5',
              title: 'OCI registry для Helm-чартов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'С версии 3.8 Helm поддерживает OCI-registry: чарты хранятся как OCI-артефакты в ghcr.io, ECR, GAR — рядом с Docker-образами. Это удобнее, чем отдельный Helm-репозиторий (ChartMuseum).' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Публикация и установка OCI-чарта',
                  code: '# Логин в registry\nhelm registry login ghcr.io -u myuser --password-stdin < token.txt\n\n# Упаковать и запушить\nhelm package ./mychart\nhelm push mychart-1.4.2.tgz oci://ghcr.io/myorg/charts\n\n# Установить из OCI\nhelm install myapp oci://ghcr.io/myorg/charts/mychart --version 1.4.2 -n production\n\n# В CI — GitHub Actions\n# helm push mychart-*.tgz oci://ghcr.io/${{ github.repository_owner }}/charts',
                },
                {
                  type: 'list',
                  items: [
                    'OCI-чарты — в том же registry, что Docker-образы',
                    'helm package → helm push oci://...',
                    'helm install oci://... --version X',
                    'Версия чарта — SEMVER, обязательна',
                    'Artifact Hub индексирует OCI-чарты (с 2024)',
                  ],
                },
                { type: 'note', text: 'OCI-registry для Helm — стандарт 2025. Отдельный Helm-репозиторий (ChartMuseum) — legacy. GitHub Actions + ghcr.io — самый простой путь: один registry для образов и чартов. На собеседовании middle: «где хранить чарты?» — «OCI registry».' },
                {
                  type: 'p',
                  text: 'Чарт в OCI — артефакт с конфигурацией application/vnd.cncf.helm.config.v1+json и слоем application/vnd.cncf.helm.chart.content.v1.tar+gzip. Тег равен version чарта, поэтому две разные сборки с одинаковым тегом невозможны, а build metadata SemVer (знак +) в теге недопустима. Путь в registry работает как папка, а имя чарта стоит последним: oci://ghcr.io/myorg/charts/mychart. Отдельный helm repo add для OCI не нужен — это главное отличие от классических репозиториев.',
                },
                {
                  type: 'code',
                  caption: 'Публикация и установка через OCI',
                  lang: 'bash',
                  code: 'helm registry login ghcr.io -u "$GH_USER" --password-stdin < token.txt\nhelm package ./mychart --version 1.4.2\nhelm push mychart-1.4.2.tgz oci://ghcr.io/myorg/charts\n\nhelm show values oci://ghcr.io/myorg/charts/mychart --version 1.4.2\nhelm install myapp oci://ghcr.io/myorg/charts/mychart --version 1.4.2 -n production\n\n# Зависимость на OCI-чарт прямо в Chart.yaml\n# dependencies:\n#   - name: mychart\n#     version: 1.4.2\n#     repository: oci://ghcr.io/myorg/charts',
                },
                {
                  type: 'table',
                  caption: 'Реестры и особенности аутентификации',
                  head: ['Реестр', 'Логин', 'Особенность'],
                  rows: [
                    ['GHCR', 'helm registry login ghcr.io -u <user> --password-stdin', 'токен с правом write:packages'],
                    ['AWS ECR', 'aws ecr get-login-password, затем helm registry login', 'регион в домене, репозиторий создаётся заранее'],
                    ['GAR', 'gcloud auth print-access-token, затем helm registry login', 'путь oci://LOCATION-docker.pkg.dev/PROJECT/REPO'],
                    ['Harbor', 'helm registry login harbor.example.com', 'поддерживает cosign и прокси-кэш чужих реестров'],
                    ['ACR', 'az acr login --name X && helm registry login X.azurecr.io', 'интеграция с Azure RBAC'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Подпись: helm verify работает только с .prov-файлами классических репозиториев, поэтому в OCI-мире используют cosign sign и cosign verify, а в кластере — policy engine, проверяющий подпись при admission. Дополнительно: helm pull oci://... --untar позволяет посмотреть шаблоны до установки, а один registry для образов и чартов упрощает RBAC, retention и сканирование уязвимостей — но требует immutable tags, иначе воспроизводимость теряется так же, как с :latest.',
                },
              ],
            },
            {
              id: 'k8-l28-s6',
              title: 'Практика в терминале: работа с Helm-релизом',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'helm@k8s:~$',
                    task: 'Проверьте чарт ./mychart линтером (helm lint), выполните идемпотентный деплой релиза myapp из ./mychart (helm upgrade --install myapp ./mychart), а затем откатите релиз myapp к ревизии 1.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Проверьте чарт ./mychart с помощью helm lint',
                        acceptedPatterns: ['^helm\\s+lint\\s+(\\./)?mychart/?$'],
                        output: '==> Linting ./mychart\n[INFO] Chart.yaml: icon is recommended\n1 chart(s) linted, 0 chart(s) failed',
                      },
                      {
                        instruction: 'Шаг 2: Выполните helm upgrade --install для релиза myapp из ./mychart',
                        acceptedPatterns: [
                          '^helm\\s+upgrade\\s+--install\\s+myapp\\s+(\\./)?mychart/?$',
                        ],
                        output: 'Release "myapp" has been upgraded. Happy Helming!\nNAME: myapp\nSTATUS: deployed\nREVISION: 2',
                      },
                      {
                        instruction: 'Шаг 3: Откатите релиз myapp к ревизии 1 (helm rollback)',
                        acceptedPatterns: ['^helm\\s+rollback\\s+myapp\\s+1$'],
                        output: 'Rollback was a success! Happy Helming!',
                      },
                    ],
                    solution: 'helm lint ./mychart\nhelm upgrade --install myapp ./mychart\nhelm rollback myapp 1',
                    hint: 'Используйте helm lint, затем helm upgrade --install и helm rollback myapp 1.',
                  },
                },
                {
                  type: 'p',
                  text: 'Что именно произошло при rollback: helm rollback myapp 1 не перематывает кластер — он создаёт новую ревизию (3) с манифестом и values из ревизии 1 и применяет её как обычный upgrade. Отсюда два следствия: история только растёт, а не «откатывается», и если между ревизиями менялись иммутабельные поля (selector Deployment, некоторые поля StatefulSet), rollback упадёт с ошибкой field is immutable — тогда нужен ручной разбор, а не повторный rollback. Ревизия 0 в helm rollback означает «откатить на предыдущую».',
                },
                {
                  type: 'code',
                  caption: 'Разбор состояния релиза после отката',
                  lang: 'bash',
                  code: 'helm history myapp -n production\n# REVISION  STATUS      DESCRIPTION\n# 1         superseded  Install complete\n# 2         superseded  Upgrade complete\n# 3         deployed    Rollback to 1\n\nhelm get manifest myapp -n production --revision 1 | head -40\nhelm get values myapp -n production --revision 3\nkubectl get deploy myapp -n production -o jsonpath=\'{.spec.template.spec.containers[0].image}\'',
                },
                {
                  type: 'list',
                  items: [
                    'rollback не перезапускает hooks, кроме объявленных pre-rollback и post-rollback',
                    'rollback не трогает PVC и CRD: данные остаются такими, какими их оставила «плохая» ревизия',
                    'релиз в статусе pending-install или pending-upgrade (прерванный CI) блокирует обычный upgrade — лечится rollback или удалением последней ревизии',
                    'helm get manifest --revision N — единственный способ увидеть, что реально было в кластере, а не что должно было быть',
                  ],
                },
                {
                  type: 'note',
                  text: 'Инженерный вывод из практики: Helm откатывает манифесты, но не данные и не внешние эффекты миграций. Поэтому upgrade с миграцией БД всегда разбивают на два релиза (схема отдельно от приложения) и держат миграции обратно совместимыми — иначе rollback приложения оставляет базу в состоянии, которое старый код не понимает.',
                },
              ],
            },
          ],
        },
        {
          id: 'k8-l23',
          title: 'Kustomize и сравнение с Helm',
          minutes: 30,
          steps: [
            {
              id: 'k8-l23-s1',
              title: 'Kustomize: overlays',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Kustomize — альтернативный подход: не шаблоны, а наслоение (overlays). Есть base (общие манифесты) и overlays (для dev/staging/prod — только отличия). Встроен в kubectl с 1.14, не требует установки.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Структура',
                  code: `app/
├── base/
│   ├── kustomization.yaml
│   ├── deployment.yaml
│   └── service.yaml
└── overlays/
    ├── dev/
    │   ├── kustomization.yaml
    │   └── replica-patch.yaml
    ├── staging/
    │   └── kustomization.yaml
    └── prod/
        ├── kustomization.yaml
        └── replica-patch.yaml`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'base/kustomization.yaml и overlays/prod/kustomization.yaml',
                  code: `# base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
commonLabels:
  app: myapp
---
# overlays/prod/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: production
resources:
  - ../../base
patches:
  - path: replica-patch.yaml
images:
  - name: myapp
    newTag: "1.4.2"`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'overlays/prod/replica-patch.yaml',
                  code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 10`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Применение',
                  code: `# Превью (что получится)
kubectl kustomize overlays/prod

# Применить
kubectl apply -k overlays/prod

# Удалить
kubectl delete -k overlays/prod`,
                },
                {
                  type: 'p',
                  text: 'kustomization.yaml — не список файлов, а конвейер трансформеров: resources, затем namespace и namePrefix, labels, images, patches, генераторы. Порядок фиксирован и важен: namePrefix применяется к целям патчей, поэтому в patch указывается имя до префикса. components — то, чего не хватает обычной схеме base/overlays: переиспользуемый набор сквозных изменений (метки, сайдкар, NetworkPolicy, PodMonitor) для разных приложений.',
                },
                {
                  type: 'code',
                  caption: 'Overlay с components, метками и двумя видами патчей',
                  lang: 'yaml',
                  code: 'apiVersion: kustomize.config.k8s.io/v1beta1\nkind: Kustomization\nnamespace: production\nresources:\n  - ../../base\n  - ingress.yaml\ncomponents:\n  - ../../components/observability\nlabels:\n  - pairs: { env: production }\n    includeSelectors: true\nimages:\n  - name: myapp\n    newName: ghcr.io/myorg/myapp\n    newTag: "1.4.2"\npatches:\n  - path: replicas-patch.yaml\n    target: { kind: Deployment, name: myapp }\n  - patch: |-\n      - op: replace\n        path: /spec/template/spec/containers/0/resources/limits/memory\n        value: 1Gi\n    target: { kind: Deployment, name: myapp }',
                },
                {
                  type: 'table',
                  caption: 'Трансформеры и их ловушки',
                  head: ['Поле', 'Что делает', 'Ловушка'],
                  rows: [
                    ['namePrefix / nameSuffix', 'переименовывает объекты и ссылки на них', 'переписывает только известные поля (serviceName, configMapRef, secretRef), не произвольные'],
                    ['labels / commonLabels', 'метки на все объекты', 'includeSelectors меняет селекторы, а selector Deployment иммутабелен — старый объект не обновится'],
                    ['images', 'замена image, tag или digest', 'newTag игнорируется, если в base указан digest'],
                    ['configMapGenerator', 'ConfigMap с hash-суффиксом в имени', 'смена содержимого даёт новый суффикс и rollout; ссылки должны идти через имя без хеша'],
                    ['patches', 'стратегическое слияние или JSON-патч (RFC 6902)', 'JSON-патчем нельзя добавить путь, которого нет в base'],
                    ['replacements', 'перенос значения из одного поля в другое', 'мощно, но легко получить синтаксически валидный бессмысленный YAML'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Практика: kustomize build overlays/prod | kubectl diff -f - перед применением и kubectl apply -k overlays/prod для деплоя. Никогда не храните в overlay секреты в открытом виде: secretGenerator плюс SOPS, sealed-secrets или External Secrets. И помните, что hash-суффикс ConfigMap — это бесплатный rollout-триггер: не отключайте его через generatorOptions, если не понимаете, как приложение узнает об изменении конфига.',
                },
              ],
            },
            {
              id: 'k8-l23-s2',
              title: 'Helm vs Kustomize',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Критерий', 'Helm', 'Kustomize'],
                  rows: [
                    ['Подход', 'Шаблоны (templating)', 'Наслоение (overlays)'],
                    ['Параметризация', 'Мощная: условия, циклы, функции', 'Ограниченная: patch, images, namespace'],
                    ['Публикация', 'Chart-репозиторий, versioning', 'Только Git'],
                    ['Rollback', 'helm rollback — из истории', 'Нет (через git revert)'],
                    ['Установка', 'helm (внешний бинарник)', 'Встроен в kubectl (-k)'],
                    ['Порог входа', 'Выше (нужно знать шаблоны)', 'Ниже (обычные YAML)'],
                    ['Когда', 'Публичные charts, сложная параметризация', 'Свои приложения, GitOps'],
                  ],
                },
                { type: 'note', text: 'В реальных командах часто Helm для сторонних приложений (bitnami/postgresql, nginx-ingress) и Kustomize для своих — манифесты читаемые, не надо учить шаблоны. ArgoCD и Flux поддерживают оба. Если сомневаетесь — Kustomize проще для собственного кода.' },
                {
                  type: 'p',
                  text: 'Противопоставление «Helm или Kustomize» устарело: ArgoCD рендерит Helm и позволяет наложить Kustomize поверх, Flux делает HelmRelease с valuesFrom и пост-обработкой, а Kustomize умеет инфлятор Helm (helmCharts в kustomization.yaml). Рабочая схема большинства команд: сторонние приложения — Helm с values в Git, свои манифесты — Kustomize overlays, а GitOps-контроллер применяет и то и другое из одного репозитория.',
                },
                {
                  type: 'code',
                  caption: 'Flux: HelmRelease с пост-рендером через Kustomize',
                  lang: 'yaml',
                  code: 'apiVersion: helm.toolkit.fluxcd.io/v2\nkind: HelmRelease\nmetadata:\n  name: ingress-nginx\n  namespace: ingress-nginx\nspec:\n  interval: 30m\n  chart:\n    spec:\n      chart: ingress-nginx\n      version: "4.11.x"\n      sourceRef: { kind: HelmRepository, name: ingress-nginx }\n  valuesFrom:\n    - kind: ConfigMap\n      name: ingress-values\n  postRenderers:\n    - kustomize:\n        patches:\n          - target: { kind: Deployment, name: ingress-nginx-controller }\n            patch: |-\n              - op: add\n                path: /spec/template/spec/topologySpreadConstraints\n                value:\n                  - maxSkew: 1\n                    topologyKey: kubernetes.io/hostname\n                    whenUnsatisfiable: ScheduleAnyway\n                    labelSelector:\n                      matchLabels: { app.kubernetes.io/name: ingress-nginx }',
                },
                {
                  type: 'table',
                  caption: 'Критерии выбора',
                  head: ['Критерий', 'Helm', 'Kustomize'],
                  rows: [
                    ['Сторонние приложения', 'стандарт: Artifact Hub, OCI, версии', 'редко: чарт нельзя наложить без рендера'],
                    ['Свои манифесты', 'можно, но шаблоны ради трёх реплик избыточны', 'читаемый YAML плюс overlay'],
                    ['Версионирование', 'version/appVersion и история ревизий', 'Git-коммит'],
                    ['Откат', 'helm rollback', 'git revert и sync'],
                    ['Секреты', 'values в Secret, helm-secrets, external-secrets', 'secretGenerator плюс SOPS или External Secrets'],
                    ['Тестируемость', 'helm template, helm unittest', 'kustomize build, kubectl diff'],
                    ['Мультитенантность', 'release на namespace и RBAC', 'overlay на namespace'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Третий вариант, который часто забывают: оператор. Если приложение — это stateful-кластер (Postgres, Kafka, Elasticsearch), оператор знает про кворум, failover и бэкапы больше, чем любой чарт. Тогда Helm ставит оператор, а оператор управляет экземпляром через CRD — и это правильный слой абстракции, а не «ещё один чарт с 300 values».',
                },
              ],
            },
            {
              id: 'k8-l23-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что лучше выбрать для установки стороннего chart (например, bitnami/postgresql)?',
                options: [
                  { id: 'a', text: 'Kustomize — проще' },
                  { id: 'b', text: 'Helm — chart уже готов, публикуется в репозитории' },
                  { id: 'c', text: 'kubectl apply — вручную' },
                  { id: 'd', text: 'Ни то, ни другое — только оператор' },
                ],
                correct: ['b'],
                explanation:
                  'Для сторонних приложений Helm — стандарт: chart уже написан, поддерживается, публикуется в репозитории. Kustomize хорош для своих манифестов. Операторы — тоже вариант, но это отдельный уровень (для БД, Kafka часто используют операторы).',
              },
            },
            {
              id: 'k8-l23-s4',
              title: 'kustomize edit: как создавать overlays',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Kustomize можно использовать без ручного написания kustomization.yaml: команды `kustomize edit set image`, `kustomize edit set replicas`, `kustomize edit add resource` — изменяют файл программно. Удобно в CI: `kustomize edit set image myapp=ghcr.io/myorg/myapp:$SHA`.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'kustomize edit',
                  code: `cd overlays/prod

# Установить новый тег образа (для CI)
kustomize edit set image myapp=ghcr.io/myorg/myapp:1.4.2

# Установить replicas
kustomize edit set replicas myapp --replicas=10

# Установить namespace
kustomize edit set namespace production

# Добавить ресурс
kustomize edit add resource ../base

# Всё это меняет kustomization.yaml — можно коммитить в Git`,
                },
                {
                  type: 'list',
                  items: [
                    'kustomize edit — CLI для изменения kustomization.yaml',
                    'set image — «заменить тег образа» (для CI)',
                    'set replicas — «изменить число реплик»',
                    'В ArgoCD Image Updater — то же через Kustomize',
                    'Flux Image Automation тоже умеет править Kustomize',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «как автоматизировать обновление образа в Kustomize?» — «kustomize edit set image ... && git commit && git push» (в GitOps-репо). Или ArgoCD Image Updater / Flux Image Automation — автоматически. Helm для этого использует --set image.tag.' },
                {
                  type: 'p',
                  text: 'kustomize edit — не редактор YAML, а генератор kustomization.yaml: он перезаписывает файл, поэтому в CI после него обязателен git diff. Команды: set image (включая --digest), set replicas, set namespace, add resource/patch/label/annotation, edit fix для миграции apiVersion старых конфигураций. kustomize build — рендер, kubectl kustomize — то же, но версия Kustomize прибита к версии kubectl, что важно для воспроизводимости между машинами разработчика и CI.',
                },
                {
                  type: 'code',
                  caption: 'CI: иммутабельный тег и серверная проверка',
                  lang: 'bash',
                  code: '# Обновить образ по digest: тег может переехать, digest — нет\nkustomize edit set image myapp=ghcr.io/myorg/myapp@sha256:abc123\n\n# Рендер и серверная проверка (admission, PSA, вебхуки)\nkustomize build overlays/prod | kubectl apply --dry-run=server -f -\n\n# Дрейф между Git и кластером: exit code 1 = есть отличия\nkustomize build overlays/prod | kubectl diff -f - || true\n\n# Версия инструмента фиксируется в CI-образе\nkustomize version',
                },
                {
                  type: 'list',
                  items: [
                    'newTag и digest взаимоисключающи: если в base образ по digest, set image --digest заменит его, а newTag будет проигнорирован',
                    'edit add patch --path file.yaml --target kind=Deployment,name=myapp — добавить патч без ручного редактирования',
                    'edit fix приводит apiVersion и устаревшие поля к актуальному виду (kustomize.config.k8s.io/v1beta1)',
                    'kubectl diff возвращает 1 при различиях — в CI это «есть дрейф», а не ошибка пайплайна',
                    'для remote base нужен --load-restrictor LoadRestrictionsNone и сетевой доступ; в закрытом CI лучше вендорить',
                  ],
                },
                {
                  type: 'note',
                  text: 'Разница между «обновить тег» и «обновить digest» — это разница между «примерно та версия» и «ровно тот образ». ArgoCD Image Updater и Flux Image Automation умеют писать digest автоматически, и тогда единственный источник правды — Git: контроллер обновляет файл, коммитит, а кластер синхронизируется. Helm в этой схеме использует --set image.tag или values-файл, но иммутабельность всё равно обеспечивается digest-ом.',
                },
              ],
            },
            {
              id: 'k8-l23-s5',
              title: 'Проверь себя: Kustomize',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте элемент Kustomize и его роль',
                pairs: [
                  { left: 'base/', right: 'Общие манифесты' },
                  { left: 'overlays/<env>/', right: 'Отличия для окружения' },
                  { left: 'patches:', right: 'Точечные изменения в base' },
                  { left: 'kustomize edit set image', right: 'Заменить тег образа (для CI)' },
                ],
                explanation:
                  'base — общее. overlays — отличия. patches — точечные изменения. kustomize edit set image — автоматизация в CI. На собеседовании middle: «чем Kustomize отличается от Helm?» — «наслоение vs шаблоны; Kustomize проще, Helm мощнее».',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'k8-a-m5',
      title: 'Практикум',
      lessons: [
        {
          id: 'k8-l30',
          title: 'Практика: сеть, хранилища, RBAC, Helm',
          minutes: 35,
          steps: [
            {
              id: 'k8-l30-s1',
              title: 'Service types',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип Service и его назначение',
                pairs: [
                  { left: 'ClusterIP', right: 'Только внутри кластера' },
                  { left: 'NodePort', right: 'Порт на каждом узле (30000–32767)' },
                  { left: 'LoadBalancer', right: 'Публичный IP через облако' },
                  { left: 'Headless (clusterIP: None)', right: 'DNS-запись на каждый под (для StatefulSet)' },
                ],
                explanation: 'ClusterIP — дефолт для межсервисного общения. NodePort — быстрый доступ без облака. LoadBalancer — один публичный IP на сервис (дорого). Headless — не балансирует, а даёт DNS на каждый под.',
              },
            },
            {
              id: 'k8-l30-s2',
              title: 'FQDN сервиса',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какое полное DNS-имя (FQDN) у сервиса `backend` в namespace `production`?',
                accepted: [
                  'backend.production.svc.cluster.local',
                  'backend.production.svc.cluster.local.',
                ],
                placeholder: 'полное имя',
                hint: 'формат: <service>.<namespace>.svc.cluster.local',
                explanation: 'backend.production.svc.cluster.local. Внутри того же namespace достаточно backend (или backend.production). FQDN нужен при обращении из другого namespace.',
              },
            },
            {
              id: 'k8-l30-s3',
              title: 'Ingress vs LoadBalancer',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем Ingress отличается от LoadBalancer Service?',
                options: [
                  { id: 'a', text: 'Это одно и то же' },
                  { id: 'b', text: 'Ingress — единая точка входа с маршрутизацией по host/path; LoadBalancer — отдельный публичный IP на каждый сервис' },
                  { id: 'c', text: 'Ingress работает только с HTTPS' },
                  { id: 'd', text: 'LoadBalancer быстрее' },
                ],
                correct: ['b'],
                explanation: 'LoadBalancer — по публичному IP на каждый сервис (дорого). Ingress — один LB с правилами: example.com/api → backend, example.com/ → frontend. Внутри кластера — ClusterIP.',
              },
            },
            {
              id: 'k8-l30-s4',
              title: 'NetworkPolicy',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что нужно для работы NetworkPolicy в кластере?',
                options: [
                  { id: 'a', text: 'CNI-плагин с поддержкой NetworkPolicy (Calico, Cilium, Antrea)' },
                  { id: 'b', text: 'Ingress Controller' },
                  { id: 'c', text: 'Правила применены через kubectl apply' },
                  { id: 'd', text: 'При default-deny egress — разрешить DNS (UDP 53) в egress' },
                ],
                correct: ['a', 'c', 'd'],
                explanation: 'NetworkPolicy работает только с CNI, который её поддерживает. Flannel, например, не поддерживает. Плюс при default-deny egress не забудьте разрешить DNS.',
              },
            },
            {
              id: 'k8-l30-s5',
              title: 'PV vs PVC',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем PV отличается от PVC?',
                options: [
                  { id: 'a', text: 'PV — для БД, PVC — для статики' },
                  { id: 'b', text: 'PV — «диск» в кластере; PVC — заявка от пода на диск' },
                  { id: 'c', text: 'Это синонимы' },
                  { id: 'd', text: 'PVC работает только в облаке' },
                ],
                correct: ['b'],
                explanation: 'PV — ресурс кластера, создаётся админом (или автоматически по StorageClass). PVC — запрос от пода («мне нужен диск 20Gi»). Kubernetes находит подходящий PV и связывает их.',
              },
            },
            {
              id: 'k8-l30-s6',
              title: 'Удаление StatefulSet',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт с PVC при удалении StatefulSet с volumeClaimTemplates?',
                options: [
                  { id: 'a', text: 'Удалятся вместе со StatefulSet' },
                  { id: 'b', text: 'Останутся, данные сохранятся, удалять вручную' },
                  { id: 'c', text: 'StatefulSet нельзя удалить, пока есть PVC' },
                  { id: 'd', text: 'PVC удалятся только через kubectl delete pvc --all' },
                ],
                correct: ['b'],
                explanation: 'Защита от случайной потери данных: StatefulSet удалили — PVC остались. Удалять вручную: kubectl delete pvc data-postgres-0, data-postgres-1 и т.д.',
              },
            },
            {
              id: 'k8-l30-s7',
              title: 'Headless Service',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните манифест Headless Service (одно поле, чтобы Service не балансировал трафик)',
                text: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: postgres-headless\nspec:\n  ____: None\n  selector:\n    app: postgres',
                blanks: [
                  { accepted: ['clusterIP'], hint: 'IP-адрес, но None = «без IP»' },
                ],
                explanation: 'clusterIP: None отключает балансировку — Service начинает возвращать DNS-записи на каждый под: postgres-0.postgres-headless, postgres-1.postgres-headless. Обязательно для StatefulSet.',
              },
            },
            {
              id: 'k8-l30-s8',
              title: 'readOnlyRootFilesystem',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в securityContext ставят readOnlyRootFilesystem: true?',
                options: [
                  { id: 'a', text: 'Ускоряет чтение файлов' },
                  { id: 'b', text: 'Запрещает приложению изменять файлы в контейнере — защита от подмены' },
                  { id: 'c', text: 'Уменьшает размер образа' },
                  { id: 'd', text: 'Это требование Kubernetes' },
                ],
                correct: ['b'],
                explanation: 'Корневая ФС только на чтение — злоумышленник не сможет подменить бинарник, дописать скрипт в PATH, установить бэкдор. Для временных файлов — отдельный emptyDir на /tmp.',
              },
            },
            {
              id: 'k8-l30-s9',
              title: 'ServiceAccount для пода',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой kind использовать в subject, чтобы дать права поду (а не человеку)?',
                options: [
                  { id: 'a', text: 'User' },
                  { id: 'b', text: 'Group' },
                  { id: 'c', text: 'ServiceAccount' },
                  { id: 'd', text: 'Namespace' },
                ],
                correct: ['c'],
                explanation: 'Поды аутентифицируются как ServiceAccount. Чтобы под мог читать узлы, нужно дать права ServiceAccount через ClusterRoleBinding с kind: ServiceAccount.',
              },
            },
            {
              id: 'k8-l30-s10',
              title: 'Синтаксис Helm',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как в шаблоне Helm обратиться к параметру `replicaCount` из values.yaml?',
                accepted: ['{{ .Values.replicaCount }}', '{{.Values.replicaCount}}', '.Values.replicaCount'],
                placeholder: '{{ ... }}',
                hint: 'Точка, Values, точка, имя',
                explanation: '{{ .Values.replicaCount }} — стандартный доступ. .Values — корневой объект с values.yaml. .Release.Name — имя релиза, .Chart.Name — имя чарта.',
              },
            },
          ],
        },
      ],
    },
  ],
};

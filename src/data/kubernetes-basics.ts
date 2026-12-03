import type { Course } from './types';

export const k8sBasicsCourse: Course = {
  slug: 'kubernetes-basics',
  title: 'Kubernetes: основы',
  subtitle: 'Поды, деплойменты, сервисы, конфигурация и первые шаги в оркестрации',
  description:
    'Kubernetes стал стандартом запуска контейнеров в продакшене. Курс объясняет ключевые абстракции на простых примерах: как описать желаемое состояние приложения, как Kubernetes сам восстанавливает упавшие поды, как отделить конфигурацию от кода, как работают probes и как выбрать правильный контроллер (Deployment, StatefulSet, DaemonSet, Job, CronJob). Практикум — комплексная практика.',
  level: 'Средний',
  tags: ['Kubernetes', 'DevOps', 'Оркестрация'],
  accent: '#7c5cff',
  icon: 'helm',
  outcomes: [
    'Объяснять устройство кластера: control plane и узлы',
    'Работать с подами, деплойментами и сервисами через kubectl',
    'Отделять конфигурацию от кода через ConfigMap и Secret',
    'Настраивать probes и ресурсы (requests/limits)',
    'Выбирать правильный контроллер: Deployment, StatefulSet, DaemonSet, Job, CronJob',
    'Отлаживать поды: Pending, CrashLoopBackOff, ImagePullBackOff',
  ],
  requirements: ['Понимание контейнеров и Docker', 'Базовый YAML', 'Умение работать в терминале'],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Архитектура и первые объекты (было k8-m1)
    // ─────────────────────────────────────────────
    {
      id: 'k8-b-m1',
      title: 'Архитектура и первые объекты',
      lessons: [
        {
          id: 'k8-l1',
          title: 'Как устроен кластер',
          minutes: 25,
          steps: [
            {
              id: 'k8-l1-s1',
              title: 'Control plane и узлы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Кластер Kubernetes состоит из управляющего слоя (control plane) и рабочих узлов (nodes). Control plane — мозг: API-сервер принимает команды, etcd хранит состояние кластера, scheduler выбирает, на каком узле запустить под, а контроллеры непрерывно приводят фактическое состояние к желаемому.' },
                {
                  type: 'mermaid',
                  caption: 'Компоненты кластера Kubernetes',
                  code: `graph TD
                    subgraph CP["Control Plane"]
                      API[API Server]
                      ETCD[etcd]
                      Sched[Scheduler]
                      CM[Controller Manager]
                    end

                    subgraph Node1["Worker Node 1"]
                      K1[Kubelet]
                      P1[Pods]
                    end

                    subgraph Node2["Worker Node 2"]
                      K2[Kubelet]
                      P2[Pods]
                    end

                    API --> ETCD
                    API --> Sched
                    API --> CM
                    API --> K1
                    API --> K2
                    K1 --> P1
                    K2 --> P2`,
                },
                { type: 'h3', text: 'Главная идея: декларативность' },
                { type: 'p', text: 'Вы не говорите Kubernetes «запусти контейнер на сервере X». Вы описываете желаемое состояние: «должно быть 3 реплики приложения версии 1.4». Контроллеры сами следят, чтобы оно выполнялось: упал под — поднимут новый, умер узел — перенесут поды на живые.' },
                { type: 'note', text: 'Это называется reconciliation loop: наблюдаем → сравниваем с желаемым → исправляем расхождение. Поняв этот цикл, вы поняли Kubernetes.' },
                {
                  type: 'h3',
                  text: 'Путь запроса: от kubectl apply до работающего контейнера',
                },
                {
                  type: 'p',
                  text: 'kubectl — это HTTP-клиент, а не оркестратор. Он читает манифест, через discovery API проверяет, что такой ресурс и такая версия API существуют, сериализует объект в JSON и отправляет POST (создание) или PATCH (изменение) на /apis/apps/v1/namespaces/default/deployments/web. Дальше запрос идёт по конвейеру kube-apiserver: TLS и аутентификация (клиентский сертификат, OIDC-токен, токен ServiceAccount) → авторизация RBAC → mutating admission (подстановка ServiceAccount, дефолты LimitRange, инъекция sidecar-контейнеров) → validating admission (PodSecurity, ResourceQuota, вебхуки) → проверка схемы и валидация полей. Только после этого объект попадает в etcd, и только apiserver пишет туда напрямую: остальные компоненты ходят исключительно через API.',
                },
                {
                  type: 'p',
                  text: 'Дальше работает не опрос, а поток событий: каждый компонент открывает LIST+WATCH на нужный ресурс, держит кэш объектов в памяти (informer) и получает ADDED/MODIFIED/DELETED. kube-controller-manager видит новый Deployment и создаёт ReplicaSet, тот — поды. kube-scheduler замечает поды без поля nodeName, прогоняет их через фильтры и оценки и записывает выбранный узел в статус. kubelet на этом узле получает событие, через CRI (containerd, CRI-O) создаёт sandbox, через CNI выдаёт поду IP, тянет образ и запускает контейнеры. Никто не командует другим напрямую — все смотрят на apiserver и пишут в него, поэтому отказ apiserver не останавливает уже запущенные поды, но полностью останавливает управление. Каждая запись идёт с предусловием: resourceVersion — маркер ревизии etcd, и если объект успел измениться между GET и PUT, apiserver вернёт 409 Conflict. Именно поэтому правки через kubectl edit под активным контроллером часто «отменяются»: контроллер перезапишет поле на следующем reconcile.',
                },
                {
                  type: 'mermaid',
                  caption: 'Жизненный цикл запроса: кто и что пишет в API',
                  code: 'sequenceDiagram\n  participant U as kubectl\n  participant A as kube-apiserver\n  participant E as etcd\n  participant C as controller-manager\n  participant S as kube-scheduler\n  participant K as kubelet\n  U->>A: POST Deployment (JSON)\n  A->>A: authn → RBAC → admission → валидация\n  A->>E: запись объекта (resourceVersion)\n  C->>A: watch → создаёт ReplicaSet и Pods\n  S->>A: watch → выбирает узел, пишет nodeName\n  K->>A: watch поды своего узла\n  K->>K: CRI sandbox → CNI → образ → контейнеры\n  K->>A: status: Running, Ready',
                },
              ],
            },
            {
              id: 'k8-l1-s2',
              title: 'Под — минимальная единица',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Под (pod) — наименьший объект, которым оперирует Kubernetes. Обычно это один контейнер, но может быть и несколько тесно связанных (например, приложение + sidecar-прокси). Контейнеры пода делят сеть и могут делить volume.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Работа с подами через kubectl',
                  code: `kubectl get pods                    # список подов
kubectl describe pod web-xxx        # подробности и события
kubectl logs web-xxx                # логи
kubectl exec -it web-xxx -- sh      # shell внутри пода
kubectl delete pod web-xxx          # удалить (деплоймент пересоздаст)`,
                },
                { type: 'p', text: 'Поды эфемерны: у каждого свой IP, при пересоздании IP меняется. Поэтому напрямую на поды никто не ссылается — для стабильного доступа есть сервисы.' },
                {
                  type: 'h3',
                  text: 'Sandbox: почему у пода есть невидимый pause-контейнер',
                },
                {
                  type: 'p',
                  text: 'В Linux изоляция строится на namespaces, и объединить два процесса в одну сеть можно только через общий network namespace. Поэтому runtime сначала создаёт sandbox — минимальный контейнер (в containerd он называется pause), который держит namespace сети и IPC, а затем запускает контейнеры приложения так, чтобы они к этим namespace присоединялись. Отсюда все следствия: у контейнеров пода один IP и один MAC, они видят друг друга на 127.0.0.1, но и порты у них общие — второй контейнер не сможет занять уже занятый 8000. Пока sandbox жив, перезапуск одного контейнера (например, после падения) не меняет IP пода; если sandbox пересоздан, под получит новый IP. Файловая система у контейнеров своя, а volume — общий, если он смонтирован в оба контейнера. В cgroup v2 под — это отдельный уровень (pod slice), поэтому лимиты складываются на уровне пода, а не только контейнеров.',
                },
                {
                  type: 'p',
                  text: 'Статус пода — агрегат, а не состояние одного процесса. Pending: объект принят, но под ещё не размещён или контейнеры не созданы (сюда же попадает ожидание образа при ImagePullBackOff). Running: под привязан к узлу и хотя бы один контейнер запущен, запускается или перезапускается. Succeeded и Failed: все контейнеры завершились, с кодом 0 или хотя бы с ненулевым — для сервисного пода это авария, для Job норма. restartPolicy действует на весь под: Always перезапускает контейнер внутри того же пода (имя и IP сохраняются, растёт счётчик RESTARTS), OnFailure — только при ненулевом коде, Never не перезапускает вовсе. initContainers выполняются строго последовательно до старта приложения, каждый обязан завершиться успешно; при restartPolicy: Always упавший init-контейнер перезапускается, а не роняет под. С версии 1.29 init-контейнер с restartPolicy: Always — это нативный sidecar: он стартует до приложения, работает параллельно с ним и не блокирует завершение Job.',
                },
                {
                  type: 'note',
                  text: 'Не складывайте в один под разнородные сервисы «чтобы было компактно»: под масштабируется целиком, живёт на одном узле и делит одну квоту ресурсов. Второй контейнер оправдан, только если он делит с приложением сеть или файловую систему (прокси, сборщик логов, синхронизатор конфигурации) и должен масштабироваться вместе с ним. Всё остальное — отдельный под и отдельный Service.',
                },
              ],
            },
            {
              id: 'k8-l1-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт, если удалить под, управляемый деплойментом?',
                options: [
                  { id: 'a', text: 'Приложение исчезнет навсегда' },
                  { id: 'b', text: 'Контроллер деплоймента заметит расхождение и создаст новый под' },
                  { id: 'c', text: 'Под восстановится сам собой с тем же IP' },
                  { id: 'd', text: 'Кластер потребует ручного вмешательства' },
                ],
                correct: ['b'],
                explanation:
                  'Это и есть reconciliation: желаемое число реплик — например 3, фактическое после удаления — 2, поэтому контроллер немедленно создаст недостающий под.',
              },
            },
            {
              id: 'k8-l1-s4',
              title: 'Компоненты control plane',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Четыре компонента control plane — что каждый делает и что будет, если он упадёт. Это классический вопрос на собеседовании DevOps.' },
                {
                  type: 'table',
                  caption: 'Control plane components',
                  head: ['Компонент', 'Что делает', 'Что если упадёт'],
                  rows: [
                    ['kube-apiserver', 'Принимает все команды (kubectl, контроллеры). REST API + auth', 'Кластер «замирает»: поды работают, но ничего не меняется'],
                    ['etcd', 'Хранит состояние кластера (key-value, Raft)', 'Кластер не может читать/писать состояние — критично'],
                    ['kube-scheduler', 'Выбирает узел для нового пода', 'Новые поды висят в Pending'],
                    ['kube-controller-manager', 'Reconciliation loop (Deployment, ReplicaSet, Node)', 'Не пересоздаются упавшие поды, не работают обновления'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'etcd — самое важное: бэкап etcd = бэкап всего кластера',
                    'apiserver — единственный, с кем общаются kubectl и kubelet',
                    'scheduler и controller-manager — «мозги»: решают и действуют',
                    'На managed-кластерах (EKS, GKE) control plane обслуживает облако',
                    'kubelet на узле — «агент», который запускает поды и следит за ними',
                  ],
                },
                { type: 'note', text: 'На собеседовании junior DevOps: «что произойдёт, если упадёт etcd?» — «кластер не сможет читать/писать состояние: kubectl не работает, новые поды не создаются; существующие поды работают, пока kubelet их не трогает». «Что делать?» — «восстановить из бэкапа etcd». Регулярный бэкап etcd — must-have в проде.' },
                {
                  type: 'h3',
                  text: 'Что именно перестаёт работать при отказе компонента',
                },
                {
                  type: 'table',
                  caption: 'Диагностика отказов control plane',
                  head: ['Компонент', 'Наблюдаемое поведение', 'Как проверить'],
                  rows: [
                    ['kube-apiserver', 'kubectl: connection refused или таймауты; новые объекты не создаются, kubelet не может отчитаться о статусах', 'kubectl get --raw=\'/readyz?verbose\' на каждом инстансе; /livez проверяет только сам процесс'],
                    ['etcd', 'Любые изменения возвращают 5xx; при потере кворума кластер фактически только читает', 'etcdctl endpoint health --cluster; метрика etcd_server_has_leader'],
                    ['kube-scheduler', 'Новые поды висят в Pending с событием FailedScheduling, работающие не затронуты', 'В событии указана причина: Insufficient cpu, node(s) had untolerated taint'],
                    ['kube-controller-manager', 'Нет реакции на изменения: поды не пересоздаются, реплики не сходятся, узлы не помечаются NotReady', 'kubectl get lease -n kube-system (лидерство kube-controller-manager)'],
                    ['kubelet на узле', 'Узел переходит в NotReady, поды на нём не перезапускаются, статусы устаревают', 'kubectl describe node <node> → Conditions и события NodeNotReady'],
                  ],
                },
                {
                  type: 'p',
                  text: 'etcd хранит всё состояние и требует кворума: кластер из трёх узлов переживает потерю одного, из пяти — двух, а чётное число выигрыша не даёт (два узла хуже одного: потеря любого останавливает запись). Каждая запись — это fsync на большинстве узлов, поэтому etcd чувствителен к диску: при fsync дольше десятков миллисекунд apiserver начинает отдавать таймауты, хотя формально жив. Историю ревизий нужно компактить (--auto-compaction-retention), а фрагментацию убирать defrag: без этого база растёт и замедляется, пока не упрётся в квоту. Scheduler работает в два прохода: Filter отбрасывает узлы, которые физически не подходят (не хватает requests, taint без toleration, не выполнены affinity, несовместимый topologySpread, PVC не в той зоне), Score ранжирует оставшиеся (баланс ресурсов, локальность образа, межподовые предпочтения), затем идёт Reserve и Bind. Если не подошёл ни один узел, под остаётся Pending до изменения кластера, а preemption может вытеснить поды с меньшим PriorityClass. kube-controller-manager — это набор из десятков независимых циклов, и каждый выбирает лидера через Lease, поэтому реплики controller-manager не конфликтуют.',
                },
                {
                  type: 'p',
                  text: 'Namespace — это область имён и граница прав, а не изолированная сеть. Объекты с одинаковым именем в разных namespace — разные объекты; RBAC-правила и ResourceQuota задаются в пределах namespace; DNS-имя включает namespace, поэтому backend в prod и backend в staging — разные адреса. При этом по умолчанию сеть между namespace открыта полностью, и изолирует её только NetworkPolicy. Служебные namespace стоит воспринимать как системные: kube-system (control plane, CoreDNS, CNI), kube-public (публичные ConfigMap вроде cluster-info), kube-node-lease (heartbeat узлов). Права чаще всего выдают именно на namespace: разработчик получает полный доступ в staging и read-only в prod, а cluster-scoped ресурсы (узлы, PV, CRD, ClusterRole) достаются платформенной команде — это и есть основная линия разграничения в многокомандном кластере.',
                },
                {
                  type: 'code',
                  caption: 'RBAC: кто решает, что запрос вообще дойдёт до admission',
                  lang: 'bash',
                  code: '# Что разрешено текущему пользователю\nkubectl auth can-i get pods -n prod\nkubectl auth can-i --list -n prod        # полный список правил\n\n# Проверка от имени другого субъекта (например, CI-бота)\nkubectl auth can-i delete secrets \\\n  --as=system:serviceaccount:ci:deployer -n prod\n\n# Разрешение = Role (в namespace) + RoleBinding\nkubectl create role pod-reader --verb=get,list,watch --resource=pods -n prod\nkubectl create rolebinding alice-read --role=pod-reader --user=alice -n prod\n\n# ClusterRole действует на весь кластер или на cluster-scoped ресурсы\nkubectl create clusterrole node-reader --verb=get,list --resource=nodes\nkubectl create clusterrolebinding bob-nodes --clusterrole=node-reader --user=bob\n\n# Аудит: кто и что запрашивал (если в кластере включён audit-log)\n# tail -f /var/log/kubernetes/audit.log | jq \'select(.verb=="delete")\'',
                },
              ],
            },
            {
              id: 'k8-l1-s5',
              title: 'Проверь себя: control plane',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте компонент и его роль',
                pairs: [
                  { left: 'kube-apiserver', right: 'Принимает команды kubectl и контроллеров' },
                  { left: 'etcd', right: 'Хранит состояние кластера' },
                  { left: 'kube-scheduler', right: 'Выбирает узел для нового пода' },
                  { left: 'kube-controller-manager', right: 'Reconciliation loop (Deployment, Node)' },
                ],
                explanation:
                  'apiserver — «входная дверь». etcd — «база состояния». scheduler — «распределяет по узлам». controller-manager — «приводит к желаемому». kubelet на узле — «запускает поды». На собеседовании junior DevOps спросят про 3–4 из них.',
              },
            },
          ],
        },
        {
          id: 'k8-l2',
          title: 'Deployment: желаемое состояние приложения',
          minutes: 30,
          steps: [
            {
              id: 'k8-l2-s1',
              title: 'Манифест деплоймента',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'deployment.yaml',
                  code: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      containers:\n        - name: web\n          image: registry.example.com/web:1.4.0\n          ports:\n            - containerPort: 8000\n          resources:\n            requests:\n              cpu: 100m\n              memory: 128Mi\n            limits:\n              cpu: 500m\n              memory: 256Mi',
                },
                { type: 'p', text: 'Применяем манифест командой kubectl apply -f deployment.yaml. Kubernetes создаст 3 пода с меткой app: web. Selector связывает деплоймент с его подами по этим меткам.' },
                { type: 'h3', text: 'Requests и limits — обязательны' },
                { type: 'p', text: 'Requests — сколько ресурсов гарантированно зарезервировать поду (по ним scheduler выбирает узел). Limits — потолок: при превышении CPU контейнер душится (throttling), при превышении памяти — убивается (OOMKilled).' },
                {
                  type: 'h3',
                  text: 'Deployment — владелец, а не сам под',
                },
                {
                  type: 'p',
                  text: 'Deployment не создаёт поды напрямую: он создаёт ReplicaSet с именем вида web-7d9f8c, а тот уже держит нужное число подов и добавляет им метку pod-template-hash с хешем шаблона. Два уровня нужны для выкатки и отката: новый ReplicaSet масштабируется вверх, старый — вниз до нуля, но не удаляется, поэтому откат — это не пересборка, а обратное масштабирование. Старые ReplicaSet хранятся в количестве revisionHistoryLimit (по умолчанию 10), и именно они образуют историю ревизий; нулевые ReplicaSet ничего не стоят, но засоряют kubectl get rs, если лимит завышен. Ключевое следствие владения: удаление Deployment каскадно удаляет ReplicaSet и поды, а kubectl delete --cascade=orphan оставляет поды жить без хозяина.',
                },
                {
                  type: 'p',
                  text: 'Ваш манифест почти никогда не содержит всех полей, которые увидит кластер: defaults подставляет apiserver при записи. Для Deployment это strategy: RollingUpdate с maxSurge и maxUnavailable по 25%, progressDeadlineSeconds: 600 и revisionHistoryLimit: 10; для пода — terminationGracePeriodSeconds: 30, restartPolicy: Always, dnsPolicy: ClusterFirst и imagePullPolicy: IfNotPresent (или Always, если тег latest либо тег не указан). Поэтому «apply не изменил ничего» обычно означает, что вы меняете поле, которое уже равно дефолту, либо поле неизменяемо (selector, имя, namespace) и требует пересоздания объекта. Серверный apply (--server-side) записывает владение полями в managedFields, и тогда конфликт двух инструментов, правящих одно поле, виден явно, а не затирается молча.',
                },
                {
                  type: 'code',
                  caption: 'Увидеть дефолты и реальный дифф до применения',
                  lang: 'bash',
                  code: '# Что apiserver добавит к минимальному манифесту\nkubectl create deployment web --image=registry.example.com/web:1.4.0 \\\n  --replicas=3 --dry-run=client -o yaml\n\n# Справка по полям без похода в документацию\nkubectl explain deployment.spec.strategy --recursive\nkubectl explain pod.spec.containers.imagePullPolicy\n\n# Что изменится на кластере (dry-run на сервере + diff)\nkubectl diff -f deployment.yaml\nkubectl apply --server-side -f deployment.yaml\n\n# Кто владеет какими полями\nkubectl get deployment web -o yaml --show-managed-fields | grep -A20 managedFields',
                },
                {
                  type: 'note',
                  text: 'Самая дорогая привычка — тег latest вместе с imagePullPolicy: IfNotPresent по умолчанию: узел уже имеет этот образ локально и не пойдёт в registry, поэтому «новая версия не выкатилась». Тег latest включает Always, но лишает вас воспроизводимости: два пода одного ReplicaSet могут стартовать с разными образами. Правило продакшена — неизменяемый тег (версия или digest) плюс IfNotPresent.',
                },
              ],
            },
            {
              id: 'k8-l2-s2',
              title: 'Обновления и откаты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Смена образа на новую версию запускает rolling update: Kubernetes постепенно поднимает новые поды и гасит старые, не роняя приложение. Параметры maxSurge и maxUnavailable контролируют скорость и доступность во время выкатки.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Выкатка и откат',
                  code: 'kubectl set image deployment/web web=registry.example.com/web:1.5.0\nkubectl rollout status deployment/web\nkubectl rollout history deployment/web\nkubectl rollout undo deployment/web        # откат на прошлую версию',
                },
                { type: 'note', text: 'Readiness probe говорит, готов ли под принимать трафик. Без неё запросы могут уйти в ещё не прогретый контейнер — классический источник ошибок при выкатке.' },
                {
                  type: 'h3',
                  text: 'Арифметика maxSurge и maxUnavailable',
                },
                {
                  type: 'table',
                  caption: 'Выкатка 10 реплик при strategy.rollingUpdate 25% / 25%',
                  head: ['Параметр', 'Правило округления', 'Значение', 'Что означает'],
                  rows: [
                    ['maxSurge', 'вверх (ceil)', '3', 'допустимо до 13 подов одновременно'],
                    ['maxUnavailable', 'вниз (floor)', '2', 'минимум 8 подов должно быть готово'],
                    ['Итог', '—', '8…13', 'ёмкость кластера должна выдержать +3 пода'],
                    ['maxSurge: 0', '—', '0', 'ёмкость не растёт, но выкатка медленнее и требует запаса'],
                    ['maxUnavailable: 0', '—', '0', 'полная доступность, но нужен запас ресурсов под surge'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Rolling update идёт порциями: контроллер добавляет поды нового ReplicaSet, ждёт, пока они станут Ready, и только затем уменьшает старый. Если новые поды не становятся готовыми, процесс встаёт, а через progressDeadlineSeconds (по умолчанию 600) Deployment получает условие ProgressDeadlineExceeded — но старые поды при этом живы, то есть сервис не падает, просто не обновляется. Обе крайности (maxSurge: 0 и maxUnavailable: 0 одновременно) запрещены: выкатка не сможет двигаться. Стратегия Recreate работает иначе — сначала гасит все поды, потом поднимает новые, что даёт гарантированно чистый старт (важно для миграций, несовместимых с двумя версиями одновременно) ценой полного простоя. Откат не «перезапускает» приложение: контроллер возвращает масштаб предыдущему ReplicaSet, поэтому откат занимает секунды, но образ на узле может быть не закеширован.',
                },
                {
                  type: 'code',
                  caption: 'Корректное завершение: preStop + grace period',
                  lang: 'yaml',
                  code: 'spec:\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  progressDeadlineSeconds: 300\n  template:\n    spec:\n      terminationGracePeriodSeconds: 45\n      containers:\n        - name: web\n          image: registry.example.com/web:1.5.0\n          lifecycle:\n            preStop:\n              exec:\n                # дать kube-proxy и балансировщику убрать под из endpoints\n                command: ["sh", "-c", "sleep 5"]\n          readinessProbe:\n            httpGet: { path: /ready, port: 8000 }',
                },
                {
                  type: 'note',
                  text: 'Удаление пода из endpoints и отправка SIGTERM происходят параллельно, а не последовательно: kube-proxy на других узлах ещё несколько секунд может слать трафик на умирающий под. Поэтому в preStop ставят короткий sleep или ждут закрытия соединений, а приложение должно перестать принимать новые запросы по SIGTERM и доработать текущие. Игнорирование этого даёт классические 502 в момент выкатки при полностью «зелёных» пробах.',
                },
              ],
            },
            {
              id: 'k8-l2-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что произойдёт при превышении лимитов ресурсов контейнером? (выберите все подходящие)',
                options: [
                  { id: 'a', text: 'Превышение CPU → троттлинг (замедление)' },
                  { id: 'b', text: 'Превышение CPU → немедленное убийство пода' },
                  { id: 'c', text: 'Превышение памяти → OOMKilled' },
                  { id: 'd', text: 'Превышение памяти → троттлинг' },
                ],
                correct: ['a', 'c'],
                explanation:
                  'CPU — сжимаемый ресурс: превысил — работаешь медленнее. Память несжимаема: выдать «меньше памяти» нельзя, поэтому ядро убивает процесс (OOMKilled).',
              },
            },
            {
              id: 'k8-l2-s4',
              title: 'Selector и labels: как Deployment находит свои поды',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Связь между Deployment и подами — только через labels (метки) и selector (селектор). Никаких «имён» или «ID». Это даёт гибкость (можно менять поды) и создаёт ловушки (два Deployment с одинаковым selector начнут «драться» за одни поды).' },
                {
                  type: 'mermaid',
                  caption: 'Selector связывает Deployment с подами по labels',
                  code: 'graph LR\n                    Dep["Deployment web<br/>selector: app=web"]\n                    Pod1["Pod<br/>labels: app=web"]\n                    Pod2["Pod<br/>labels: app=web"]\n                    Pod3["Pod<br/>labels: app=web"]\n                    Pod4["Pod<br/>labels: app=api"]\n                    Dep -.->|"управляет"| Pod1\n                    Dep -.->|"управляет"| Pod2\n                    Dep -.->|"управляет"| Pod3\n                    Dep -.->|"НЕ управляет"| Pod4',
                },
                {
                  type: 'list',
                  items: [
                    'matchLabels — точное совпадение: app=web',
                    'matchExpressions — условия: In, NotIn, Exists',
                    'Selector неизменяем после создания Deployment (только пересоздать)',
                    'Два Deployment с одинаковым selector — конфликт, поды «перетягиваются»',
                    'kubectl get pods -l app=web — фильтр по labels',
                  ],
                },
                { type: 'note', text: 'Классический инцидент: разработчик скопировал deployment.yaml, поменял только name (web → api), но забыл selector и labels. Теперь два Deployment претендуют на одни поды. Проявление: «поды исчезают и появляются», «replicas не сходится». На собеседовании junior DevOps: «как Deployment связан с подами?» — «через selector и labels, не по имени».' },
                {
                  type: 'h3',
                  text: 'Labels, annotations и границы применимости селектора',
                },
                {
                  type: 'p',
                  text: 'Labels — это индексируемые пары ключ-значение, по которым работает выборка (селекторы сервисов, деплойментов, NetworkPolicy, kubectl -l). Имя метки ограничено 63 символами, опциональный префикс — DNS-именем до 253 символов, значение может быть пустым, но не может содержать произвольный текст. Annotations — наоборот, свободный текст до 256 КиБ суммарно, они не индексируются и не выбираются: там живут хеши конфигурации, адреса балансировщиков, параметры инъекции. Практическое правило: если по значению нужно фильтровать — это label, если нужно что-то сохранить или передать инструменту — annotation.',
                },
                {
                  type: 'p',
                  text: 'Кроме равенства (matchLabels) селекторы поддерживают множества: matchExpressions с операторами In, NotIn, Exists и DoesNotExist, а в kubectl — выражения вида -l \'app in (web,api),tier!=cache,!canary\'. Два важных ограничения. Первое: селектор действует только внутри своего namespace — Deployment в prod не увидит поды с теми же метками в staging. Второе: селектор ReplicaSet неизменяем после создания, потому что смена селектора означала бы «отпустить» существующие поды и подобрать чужие. Владение фиксируется в ownerReferences пода, и сборщик мусора удаляет объект, когда у него не остаётся владельцев — поэтому под, у которого пропал владелец (например, при --cascade=orphan), живёт сам по себе, но не пересоздаётся.',
                },
                {
                  type: 'code',
                  caption: 'Работа с метками и селекторами',
                  lang: 'bash',
                  code: '# Показать метки и отфильтровать по множеству значений\nkubectl get pods --show-labels\nkubectl get pods -l \'app in (web,api),tier!=cache\'\nkubectl get pods -l \'canary\'                 # ключ существует\nkubectl get pods -l \'!canary\'                # ключа нет\n\n# Поставить/снять метку (осторожно: можно вывести под из-под селектора)\nkubectl label pod web-7d9f8c-x7k2p canary=true\nkubectl label pod web-7d9f8c-x7k2p canary-\n\n# Кто владелец пода (ownerReferences), а не «метки шаблона»\nkubectl get pod web-7d9f8c-x7k2p -o jsonpath=\'{.metadata.ownerReferences[0].name}{"\\n"}\'\n\n# Рекомендуемые метки (единый язык для всех инструментов)\n# app.kubernetes.io/name, /instance, /version, /component, /part-of, /managed-by',
                },
                {
                  type: 'note',
                  text: 'Снимите метку, которую использует селектор Deployment, — и контроллер немедленно создаст новый под вместо «осиротевшего», а старый продолжит работать и потреблять ресурсы. Обратная ошибка тоже дорога: если селектор одного Deployment пересекается с метками подов другого, оба контроллера начнут считать их своими, и число реплик будет плавать. Поэтому метку app ставят один раз в шаблоне и никогда не меняют вручную на живых подах.',
                },
              ],
            },
            {
              id: 'k8-l2-s5',
              title: 'Проверь себя: стратегии',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая стратегия обновления (strategy.type) в Deployment недоступна?',
                options: [
                  { id: 'a', text: 'RollingUpdate (по умолчанию)' },
                  { id: 'b', text: 'Recreate (сначала удалить все, потом создать)' },
                  { id: 'c', text: 'BlueGreen (два окружения, переключение трафика)' },
                  { id: 'd', text: 'Все перечисленные есть в стандартном Deployment' },
                ],
                correct: ['c'],
                explanation:
                  'В стандартном Deployment только RollingUpdate и Recreate. BlueGreen и Canary — это паттерны поверх (Ingress, Service, Argo Rollouts, Flagger), не «strategy.type». На собеседовании middle DevOps: «как сделать blue-green в K8s?» — «через два Deployment + Service с selector, или Argo Rollouts».',
              },
            },
            {
              id: 'k8-l2-s6',
              title: 'Практика в терминале: деплой и откат Deployment',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'k8s@cluster:~$',
                    task: 'Примените манифест deployment.yaml, проверьте статус выкатки деплоймента web, а затем выполните откат (rollout undo) к предыдущей ревизии.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Примените манифест deployment.yaml через kubectl apply',
                        acceptedPatterns: ['^kubectl\\s+apply\\s+-f\\s+deployment\\.ya?ml$'],
                        output: 'deployment.apps/web configured',
                      },
                      {
                        instruction: 'Шаг 2: Проверьте статус выкатки deployment/web',
                        acceptedPatterns: [
                          '^kubectl\\s+rollout\\s+status\\s+deployment(/|\\s+)web$',
                        ],
                        output: 'Waiting for deployment "web" rollout to finish: 1 out of 3 new replicas have been updated...\ndeployment "web" successfully rolled out',
                      },
                      {
                        instruction: 'Шаг 3: Откатите deployment/web на предыдущую версию',
                        acceptedPatterns: [
                          '^kubectl\\s+rollout\\s+undo\\s+deployment(/|\\s+)web$',
                        ],
                        output: 'deployment.apps/web rolled back',
                      },
                    ],
                    solution: 'kubectl apply -f deployment.yaml\nkubectl rollout status deployment/web\nkubectl rollout undo deployment/web',
                    hint: 'Используйте kubectl apply -f, затем kubectl rollout status и kubectl rollout undo.',
                  },
                },
                {
                  type: 'h3',
                  text: 'Как читать состояние выкатки, а не только ждать её',
                },
                {
                  type: 'p',
                  text: 'У Deployment два счётчика поколений: metadata.generation увеличивается при каждом изменении спеки, а status.observedGeneration показывает, до какого поколения контроллер успел дойти. Если observedGeneration меньше generation — контроллер ещё не отреагировал, и любые выводы о статусе преждевременны. Условия Available и Progressing описывают разные вещи: первое — сколько реплик реально готовы, второе — двигается ли выкатка или застряла. ReplicaFailure появляется, когда контроллер не может создать под (например, из-за квоты или запрета admission). Полезные поля статуса: replicas (всего), updatedReplicas (новый шаблон), readyReplicas, availableReplicas (готовы и проработали minReadySeconds).',
                },
                {
                  type: 'code',
                  caption: 'Полный цикл наблюдения за выкаткой',
                  lang: 'bash',
                  code: '# 1. Запуск и живое ожидание (exit code 0 — успех, 1 — таймаут)\nkubectl set image deployment/web web=registry.example.com/web:1.5.0\nkubectl rollout status deployment/web --timeout=180s\n\n# 2. Поколения и условия\nkubectl get deployment web \\\n  -o jsonpath=\'{.metadata.generation} → {.status.observedGeneration}{"\\n"}\'\nkubectl get deployment web -o jsonpath=\'{range .status.conditions[*]}{.type}={.status} {.reason}{"\\n"}{end}\'\n\n# 3. Два ReplicaSet: старый гасится, новый набирает\nkubectl get rs -l app=web -o wide\n\n# 4. Поды нового шаблона и причины, по которым они не Ready\nkubectl get pods -l app=web --sort-by=.metadata.creationTimestamp\nkubectl describe pod <pod> | sed -n \'/Events/,$p\'\n\n# 5. Откат на конкретную ревизию\nkubectl rollout history deployment/web\nkubectl rollout undo deployment/web --to-revision=3',
                },
                {
                  type: 'note',
                  text: 'Если rollout status висит, смотрите не на поды, а на разницу между updatedReplicas и readyReplicas: она показывает, сколько новых подов создано, но не проходит readiness. Это почти всегда либо ошибка в пробе (неверный путь, порт, таймаут), либо зависимость, недоступная новой версии. Откат в такой ситуации безопасен и не требует разбора: старый ReplicaSet уже существует, поэтому возврат занимает секунды, а диагностику можно продолжить на копии манифеста.',
                },
              ],
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — Сеть и конфигурация (было k8-m2)
    // ─────────────────────────────────────────────
    {
      id: 'k8-b-m2',
      title: 'Сеть и конфигурация',
      lessons: [
        {
          id: 'k8-l3',
          title: 'Service: стабильная точка входа',
          minutes: 25,
          steps: [
            {
              id: 'k8-l3-s1',
              title: 'Зачем нужен сервис',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Поды рождаются и умирают, их IP меняются. Service — стабильный виртуальный IP и DNS-имя, которые балансируют трафик между живыми подами, отобранными по меткам.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'service.yaml',
                  code: `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web          # те же метки, что у подов деплоймента
  ports:
    - port: 80        # порт сервиса
      targetPort: 8000 # порт контейнера`,
                },
                { type: 'h3', text: 'Типы сервисов' },
                {
                  type: 'list',
                  items: [
                    'ClusterIP (по умолчанию) — доступен только внутри кластера. Стандарт для межсервисного общения.',
                    'NodePort — открывает порт на каждом узле, пробрасывая его на сервис.',
                    'LoadBalancer — просит у облака внешний балансировщик с публичным IP.',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Service — это набор правил, а не процесс',
                },
                {
                  type: 'p',
                  text: 'ClusterIP не принадлежит ни одному интерфейсу: в поде нет процесса, который слушает этот адрес, поэтому ping по нему не проходит и это нормально. Правила создаёт kube-proxy (или eBPF-агент Cilium, заменяющий его целиком): в режиме iptables — цепочки KUBE-SERVICES с DNAT на случайный под, в режиме IPVS — виртуальный сервер с алгоритмом round-robin и реальными бэкендами, в eBPF — карта соответствий в ядре без промежуточных правил. Набор бэкендов хранится не в Service, а в EndpointSlice: контроллер endpoints обновляет срезы по мере готовности подов, до 100 адресов на срез, а kubectl get endpoints показывает объединённый результат. Отсюда три следствия, которые объясняют большинство «странностей»: балансировка здесь статистическая и не учитывает загрузку подов; новый под появляется в балансировке с задержкой в секунды, а не мгновенно; под, не прошедший readiness, в балансировку не попадает вообще.',
                },
                {
                  type: 'table',
                  caption: 'Типы Service: что создаётся и кто это реализует',
                  head: ['Тип', 'Что появляется', 'Кто реализует', 'Когда использовать'],
                  rows: [
                    ['ClusterIP', 'виртуальный IP внутри кластера', 'kube-proxy / eBPF', 'общение сервисов внутри кластера'],
                    ['NodePort', 'порт 30000–32767 на каждом узле + ClusterIP', 'kube-proxy', 'отладка, свои балансировщики, on-premise'],
                    ['LoadBalancer', 'внешний LB, проброшенный на NodePort', 'cloud-controller-manager + облако', 'публичный доступ в managed-облаке'],
                    ['Headless', 'DNS-записи на каждый под, без ClusterIP', 'CoreDNS', 'StatefulSet, клиентское балансирование'],
                    ['ExternalName', 'CNAME на внешнее имя, без прокси', 'CoreDNS', 'внешняя зависимость под кластерным именем'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Порты: port — то, что слушает сам Service, targetPort — порт контейнера (число или имя порта из пода, что спасает при смене номера), nodePort — внешний порт узла. sessionAffinity: ClientIP привязывает клиента к поду через хеш адреса: полезно для не-идемпотентных сессий, но ломает равномерность и мешает выкатке, потому что клиенты «прилипают» к старым подам. externalTrafficPolicy: Local у NodePort и LoadBalancer сохраняет исходный IP клиента и убирает лишний хоп, но требует, чтобы под был на каждом узле, иначе часть узлов будет отвечать отказом. Service без selector не создаёт endpoints автоматически — их ведут вручную, и это штатный способ дать приложению стабильное имя для внешней БД. Проверять связку нужно по endpoints, а не по статусу Service: kubectl get endpoints web покажет пустой список при живых подах, если метки не совпали, порт назван иначе или поды не Ready.',
                },
              ],
            },
            {
              id: 'k8-l3-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как Service находит поды, на которые нужно пересылать трафик?',
                options: [
                  { id: 'a', text: 'По IP-адресам из манифеста' },
                  { id: 'b', text: 'По имени деплоймента' },
                  { id: 'c', text: 'По совпадению selector с метками подов' },
                  { id: 'd', text: 'По порядку создания подов' },
                ],
                correct: ['c'],
                explanation:
                  'Связь только через метки: selector сервиса должен совпадать с labels подов. Имена не имеют значения — поэтому смена меток ломает трафик, это частая ошибка новичков.',
              },
            },
            {
              id: 'k8-l3-s3',
              title: 'DNS: как поды находят сервис',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Kubernetes запускает CoreDNS — внутренний DNS. Каждый Service получает DNS-имя. Поды обращаются друг к другу по этим именам, не по IP: бэкенд ищет postgres, а не 10.96.45.12. Это делает инфраструктуру переносимой: IP меняются, DNS-имена — нет.' },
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
                { type: 'note', text: 'Классическая проблема: «сервис не пингуется». Это нормально — ClusterIP виртуальный, ICMP не работает. Проверяйте через nslookup (DNS) и curl/wget на порт (TCP). Если DNS не резолвится — проверьте CoreDNS и selector сервиса.' },
                {
                  type: 'h3',
                  text: 'Что именно отвечает за имена внутри кластера',
                },
                {
                  type: 'p',
                  text: 'CoreDNS — обычное приложение в кластере: Deployment с двумя и более репликами в kube-system и Service с историческим именем kube-dns, адрес которого (типично 10.96.0.10) kubelet прописывает в resolv.conf каждого пода. CoreDNS смотрит на Services и EndpointSlices через watch и отвечает по зоне cluster.local; поведение задаётся Corefile в ConfigMap coredns — цепочкой плагинов: errors, health, ready, kubernetes (зона и обратные зоны), forward . /etc/resolv.conf (всё внешнее — на апстрим), cache 30, loop, reload, loadbalance. Отказ выглядит одинаково независимо от причины: приложение «висит» на connect или получает таймаут, а kubectl exec с nslookup показывает SERVFAIL или долгие ответы. Проверять надо в таком порядке: готовность подов CoreDNS, наличие endpoints у сервиса kube-dns, нагрузку на CoreDNS (лимиты CPU дают throttling и рост latency), затем уже приложение.',
                },
                {
                  type: 'p',
                  text: 'В /etc/resolv.conf пода kubelet пишет search-домены и options ndots:5. Это значит, что имя с менее чем пятью точками сначала трактуется как относительное: backend → backend.<ns>.svc.cluster.local → backend.svc.cluster.local → backend.cluster.local, и только потом как внешнее. Для коротких имён удобно, для внешних — дорого: api.stripe.com (две точки) получит несколько лишних запросов с NXDOMAIN, прежде чем уйдёт на апстрим. Отсюда практики: обращаться к внешним сервисам по FQDN с точкой в конце (она отключает поиск), понижать ndots через dnsConfig, ставить NodeLocal DNSCache на узлы с интенсивным DNS. dnsPolicy: ClusterFirst действует по умолчанию; Default наследует резолвер узла; None позволяет задать nameservers вручную; для подов с hostNetwork нужен ClusterFirstWithHostNet, иначе кластерные имена им не видны.',
                },
                {
                  type: 'code',
                  caption: 'Corefile и resolv.conf пода',
                  lang: 'text',
                  code: '# ConfigMap coredns (kube-system), ключ Corefile\n.:53 {\n    errors\n    health\n    ready\n    kubernetes cluster.local in-addr.arpa ip6.arpa {\n        pods insecure\n        fallthrough in-addr.arpa ip6.arpa\n    }\n    forward . /etc/resolv.conf\n    cache 30\n    loop\n    reload\n    loadbalance\n}\n\n# /etc/resolv.conf внутри пода\nnameserver 10.96.0.10\nsearch default.svc.cluster.local svc.cluster.local cluster.local\noptions ndots:5\n\n# Короткое имя -> до 5 попыток; FQDN с точкой -> один запрос\ncurl http://backend:8000/            # резолвится через search\ncurl http://backend.default.svc.cluster.local./   # без поиска',
                },
                {
                  type: 'note',
                  text: 'Классический ложный след: «DNS не работает» на самом деле означает, что NetworkPolicy запрещает UDP/TCP 53 из namespace приложения — CoreDNS при этом здоров, а nslookup висит. И обратное: имя резолвится, но соединение не устанавливается, потому что политика разрешает DNS, но не порт 8000. Разделяйте эти два шага диагностики: сначала nslookup (имя → IP), потом curl по IP.',
                },
              ],
            },
            {
              id: 'k8-l3-s4',
              title: 'Проверь себя: DNS',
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
              id: 'k8-l3-s5',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип Service и его доступ',
                pairs: [
                  { left: 'ClusterIP', right: 'Только внутри кластера' },
                  { left: 'NodePort', right: 'Порт на каждом узле (30000–32767)' },
                  { left: 'LoadBalancer', right: 'Публичный IP через облако' },
                  { left: 'ExternalName', right: 'DNS CNAME на внешний домен' },
                ],
                explanation:
                  'ClusterIP — внутри. NodePort — на узле. LoadBalancer — облачный LB. ExternalName — мост к внешнему сервису (без selector). На собеседовании junior DevOps: «какой тип Service выбрать для внешнего доступа?» — «LoadBalancer или Ingress».',
              },
            },
          ],
        },
        {
          id: 'k8-l4',
          title: 'ConfigMap и Secret',
          minutes: 25,
          steps: [
            {
              id: 'k8-l4-s1',
              title: 'Конфигурация вне образа',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Образ должен быть одинаковым на всех окружениях, а настройки — разными. ConfigMap хранит несекретную конфигурацию (адреса, флаги, лимиты), Secret — чувствительные данные (пароли, токены). Подключаются как переменные окружения или файлы.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Подключение конфигурации к деплойменту',
                  code: `spec:
  containers:
    - name: web
      image: web:1.4.0
      envFrom:
        - configMapRef:
            name: web-config
      env:
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: password`,
                },
                { type: 'note', text: 'Secret в Kubernetes — это base64, а не шифрование: любой, кто может прочитать объект, видит значение. Для настоящей защиты включайте encryption at rest и настраивайте RBAC, либо используйте внешние хранилища секретов.' },
                {
                  type: 'h3',
                  text: 'Что обновляется на лету, а что нет',
                },
                {
                  type: 'table',
                  caption: 'Способ подключения ConfigMap и реакция на изменение',
                  head: ['Способ', 'Обновляется в работающем поде', 'Задержка / условие'],
                  rows: [
                    ['env / envFrom', 'нет', 'только пересоздание контейнера'],
                    ['volume (обычное монтирование)', 'да', 'до ~1 минуты (sync kubelet + кэш)'],
                    ['volume + subPath', 'нет', 'нужен перезапуск пода'],
                    ['immutable: true', 'никогда', 'только удалить и создать заново'],
                  ],
                },
                {
                  type: 'p',
                  text: 'ConfigMap состоит из data (UTF-8) и binaryData (base64), а суммарный размер ограничен 1 МиБ, потому что объект целиком лежит в etcd и целиком же приходит в kubelet при каждом watch-событии. Флаг immutable: true запрещает любые изменения и снимает с apiserver необходимость рассылать объект при каждом watch — на кластерах с тысячами конфигураций это заметная экономия, но процесс меняется: обновление означает создание нового ConfigMap (часто с хешем версии в имени) и правку ссылки в шаблоне пода. Монтирование идёт через временный каталог: kubelet атомарно подменяет симлинк ..data, поэтому приложение никогда не увидит файл наполовину записанным, но увидит его только если само перечитывает. Файлы по умолчанию монтируются только на чтение с режимом 0644, а items позволяет переименовать ключи и задать отдельные пути и права.',
                },
                {
                  type: 'code',
                  caption: 'Немутабельный ConfigMap и точечное монтирование',
                  lang: 'yaml',
                  code: 'apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: web-config-v7\nimmutable: true                 # изменения запрещены, нужен новый объект\ndata:\n  app.yaml: |\n    log_level: info\n    feature_x: true\n---\nspec:\n  template:\n    metadata:\n      annotations:\n        checksum/config: "7f3a9c"   # смена хеша = новая ревизия Deployment\n    spec:\n      containers:\n        - name: web\n          volumeMounts:\n            - name: cfg\n              mountPath: /etc/web\n      volumes:\n        - name: cfg\n          configMap:\n            name: web-config-v7\n            defaultMode: 0644\n            items:\n              - key: app.yaml\n                path: app.yaml',
                },
                {
                  type: 'note',
                  text: 'Правило, которое снимает половину инцидентов: конфигурация, влияющая на поведение процесса при старте, должна менять хеш в аннотации шаблона пода. Иначе ConfigMap обновился, файл на диске обновился, а приложение продолжает работать со старым значением в памяти — и «деплой прошёл», хотя ничего не изменилось. Обратная сторона: конфигурация, которую приложение умеет перечитывать по SIGHUP, не требует перезапуска, и это предпочтительнее для лимитов и таймаутов.',
                },
              ],
            },
            {
              id: 'k8-l4-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему нельзя зашивать конфигурацию окружения прямо в образ?',
                options: [
                  { id: 'a', text: 'Образы не умеют хранить переменные' },
                  { id: 'b', text: 'Тогда на каждое окружение нужен свой образ — ломается принцип «собрал один раз, запускай везде»' },
                  { id: 'c', text: 'Kubernetes запрещает ENV в Dockerfile' },
                  { id: 'd', text: 'ConfigMap работает быстрее' },
                ],
                correct: ['b'],
                explanation:
                  'Один и тот же проверенный образ должен идти через все окружения: dev → stage → prod. Различия выносим в ConfigMap/Secret. Иначе на прод уезжает не тот артефакт, что тестировался.',
              },
            },
            {
              id: 'k8-l4-s3',
              title: 'Secret: типы и способы создания',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Secret — не «один тип», а несколько: Opaque (обычные пары ключ-значение), docker-registry (креды для приватного registry), tls (сертификат + ключ), service-account-token. Kubernetes понимает тип и использует его по-разному.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание Secret',
                  code: `# 1. Из командной строки (base64 кодируется автоматически)
kubectl create secret generic db-secret \\
  --from-literal=username=app \\
  --from-literal=password=secret123

# 2. Из файла
kubectl create secret generic tls-secret \\
  --from-file=tls.crt=./cert.pem \\
  --from-file=tls.key=./key.pem

# 3. Docker registry (для приватного registry)
kubectl create secret docker-registry regcred \\
  --docker-server=ghcr.io \\
  --docker-username=myuser \\
  --docker-password=$TOKEN

# 4. Из YAML (значения должны быть base64!)
echo -n 'secret123' | base64   # c2VjcmV0MTIz`,
                },
                {
                  type: 'list',
                  items: [
                    'Opaque — обычные пары ключ-значение (дефолт)',
                    'kubernetes.io/dockerconfigjson — креды для registry',
                    'kubernetes.io/tls — сертификат + приватный ключ (для Ingress)',
                    'kubernetes.io/service-account-token — токен SA (для K8s API)',
                    'base64 — это НЕ шифрование: kubectl get secret -o yaml покажет всё',
                  ],
                },
                { type: 'note', text: 'На собеседовании junior DevOps: «Secret в Kubernetes шифрует данные?» — «нет, base64 — это кодирование, не шифрование; для шифрования — encryption at rest (EncryptionConfiguration) или внешние Vault/Sealed Secrets». Правильный ответ «base64 — не шифрование» — важный сигнал, что вы понимаете разницу.' },
                {
                  type: 'h3',
                  text: 'Типы Secret и где на самом деле живёт защита',
                },
                {
                  type: 'table',
                  caption: 'Встроенные типы Secret',
                  head: ['Тип', 'Обязательные ключи', 'Где используется'],
                  rows: [
                    ['Opaque', 'любые', 'пароли, токены, ключи приложения'],
                    ['kubernetes.io/dockerconfigjson', '.dockerconfigjson', 'imagePullSecrets для приватного registry'],
                    ['kubernetes.io/tls', 'tls.crt, tls.key', 'Ingress и TLS-терминация'],
                    ['kubernetes.io/basic-auth', 'username, password', 'реестры и API с basic-auth'],
                    ['kubernetes.io/ssh-auth', 'ssh-privatekey', 'git-ops, доступ по SSH'],
                    ['kubernetes.io/service-account-token', 'token, ca.crt', 'legacy-токен SA (с 1.24 не создаётся автоматически)'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Secret не шифрует: base64 — это кодирование, и kubectl get secret -o jsonpath с decode вернёт открытый текст любому, у кого есть право чтения. Защита строится слоями. RBAC: право get/list на secrets в namespace равно доступу ко всем значениям сразу, причём list особенно опасен, потому что не требует знать имена. Encryption at rest: EncryptionConfiguration с провайдером aescbc или внешним KMS шифрует значения в etcd, но apiserver по-прежнему отдаёт их в открытом виде авторизованному клиенту — это защита диска и бэкапа, а не API. Внешние хранилища: External Secrets Operator синхронизирует значения из Vault или облачного секрет-менеджера в обычный Secret, Secrets Store CSI Driver монтирует их файлом вообще без объекта Secret в etcd. Токены ServiceAccount теперь выдаются через TokenRequest: короткоживущие (по умолчанию 1 час), привязанные к audience и автоматически ротируемые kubelet — legacy-секреты с бессрочным токеном остались только для совместимости.',
                },
                {
                  type: 'code',
                  caption: 'Практика: создание, проверка прав, декодирование',
                  lang: 'bash',
                  code: '# Secret для приватного registry (тип задаётся сам)\nkubectl create secret docker-registry regcred \\\n  --docker-server=registry.example.com \\\n  --docker-username=ci --docker-password="$TOKEN"\n\n# TLS из файлов\nkubectl create secret tls web-tls --cert=tls.crt --key=tls.key\n\n# Из литералов (stringData принимает открытый текст)\nkubectl create secret generic db --from-literal=password=s3cr3t --dry-run=client -o yaml\n\n# Что реально лежит внутри\nkubectl get secret db -o jsonpath=\'{.data.password}\' | base64 -d; echo\n\n# Кто ещё может это прочитать\nkubectl auth can-i list secrets -n prod\nkubectl get rolebindings -n prod -o wide',
                },
                {
                  type: 'note',
                  text: 'Секрет в переменной окружения виден в /proc/<pid>/environ, попадает в дампы процессов, в логи паник и в kubectl describe pod; секрет в аргументах командной строки виден в ps. Поэтому значение монтируют файлом, а не передают через env, и не печатают в стартовых логах. И помните: удаление Secret не отзывает уже прочитанное значение — если токен утёк, его нужно ротировать, а не просто удалить объект.',
                },
              ],
            },
            {
              id: 'k8-l4-s4',
              title: 'Проверь себя: Secret',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Secret в Kubernetes хранит данные в base64. Это…',
                options: [
                  { id: 'a', text: 'Шифрование: без ключа не прочитать' },
                  { id: 'b', text: 'Кодирование: любой с доступом к объекту видит значение через kubectl get secret -o yaml' },
                  { id: 'c', text: 'Хэширование: необратимо' },
                  { id: 'd', text: 'Сжатие: уменьшает размер' },
                ],
                correct: ['b'],
                explanation:
                  'base64 — обратимое кодирование, не шифрование. Любой, у кого есть RBAC-доступ к Secret, прочитает значение. Настоящая защита: encryption at rest (EncryptionConfiguration), RBAC (кто может читать), внешние Vault/Sealed Secrets.',
              },
            },
            {
              id: 'k8-l4-s5',
              title: 'Проверь себя: монтирование',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте способ подключения и его особенность',
                pairs: [
                  { left: 'envFrom.configMapRef', right: 'Все ключи ConfigMap как переменные' },
                  { left: 'env.valueFrom.secretKeyRef', right: 'Один ключ Secret как переменная' },
                  { left: 'volumeMounts + volumes.configMap', right: 'ConfigMap как файлы в поде' },
                  { left: 'volumeMounts + volumes.secret', right: 'Secret как файлы (монтируются tmpfs)' },
                ],
                explanation:
                  'envFrom — все ключи разом. secretKeyRef — один ключ. ConfigMap/Secret как volume — файлы в поде. Secret-файлы монтируются в tmpfs (в RAM) и не пишутся на диск узла. Обновление ConfigMap/Secret: env — только при рестарте пода, volume — через несколько секунд автоматически (kubelet синхронизирует).',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — Наблюдаемость и продакшн (было k8-m3)
    // ─────────────────────────────────────────────
    {
      id: 'k8-b-m3',
      title: 'Наблюдаемость и продакшн',
      lessons: [
        {
          id: 'k8-l5',
          title: 'Probes: как K8s понимает, что под жив',
          minutes: 30,
          steps: [
            {
              id: 'k8-l5-s1',
              title: 'liveness, readiness, startup',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Три типа проб',
                  head: ['Проба', 'Вопрос', 'Что делает K8s при провале'],
                  rows: [
                    ['liveness', 'Жив ли процесс?', 'Перезапускает контейнер'],
                    ['readiness', 'Готов ли принимать трафик?', 'Убирает из endpoints сервиса (не убивает)'],
                    ['startup', 'Стартовал ли?', 'Ждёт (даёт время), при провале — перезапуск'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Все три пробы в манифесте',
                  code: `spec:
  containers:
    - name: web
      image: web:1.4.0
      ports:
        - containerPort: 8000
      startupProbe:
        httpGet: { path: /healthz, port: 8000 }
        failureThreshold: 30
        periodSeconds: 2
      readinessProbe:
        httpGet: { path: /ready, port: 8000 }
        periodSeconds: 5
      livenessProbe:
        httpGet: { path: /live, port: 8000 }
        periodSeconds: 10`,
                },
                { type: 'note', text: 'Классическая ошибка: liveness на тот же эндпоинт, что readiness. Если приложение перегружено и отвечает медленно — liveness начнёт его перезапускать, только усугубляя ситуацию. liveness должна проверять «не завис ли процесс», а не «справляется ли с нагрузкой».' },
                {
                  type: 'h3',
                  text: 'Бюджет обнаружения: сколько времени K8s реально ждёт',
                },
                {
                  type: 'table',
                  caption: 'Дефолты probe и их вклад в задержку',
                  head: ['Параметр', 'По умолчанию', 'На что влияет'],
                  rows: [
                    ['periodSeconds', '10', 'частота проверки'],
                    ['timeoutSeconds', '1', 'ожидание ответа; частая причина ложных провалов'],
                    ['failureThreshold', '3', 'провалов подряд до реакции → ~30 с'],
                    ['successThreshold', '1', 'для readiness можно больше, чтобы не «мигать»'],
                    ['initialDelaySeconds', '0', 'историческая замена startupProbe'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Пробы выполняет kubelet на узле, а не control plane: для httpGet он идёт запросом из сети узла в сеть пода, для exec запускает процесс внутри контейнера через CRI, для tcpSocket открывает соединение. Провал liveness означает не «медленно», а «не отвечает»: kubelet убивает контейнер (SIGTERM, затем SIGKILL по истечении grace period) и перезапускает его по restartPolicy — под и IP сохраняются, растёт RESTARTS. Провал readiness ничего не убивает: EndpointSlice помечает адрес неготовым, kube-proxy перестаёт слать на него трафик, но контейнер живёт и может восстановиться. Провал startup убивает контейнер только после исчерпания failureThreshold — и в этом его смысл: он не даёт недогретому процессу попасть под liveness. Наружу всё это видно через conditions пода: PodScheduled, Initialized, ContainersReady, Ready; kubectl wait --for=condition=Ready ждёт агрегат Ready, в который readiness и входит, поэтому wait может «висеть» при формально Running поде.',
                },
                {
                  type: 'p',
                  text: 'Три пробы решают три разные задачи, и подменять их друг другом нельзя. Liveness отвечает на вопрос «завис ли процесс» и обязана быть дешёвой и локальной: проверка внешней зависимости в liveness превращает падение БД в перезапуск всего парка приложений. Readiness отвечает «можно ли давать трафик» и может быть дороже: прогрев кэша, готовность пула соединений, миграции. Startup отвечает «закончился ли старт» и нужна ровно там, где время старта непредсказуемо. Ещё одна деталь: minReadySeconds задерживает попадание пода в Available после того, как readiness прошла, — это защита от пода, который «готов», но падает через две секунды.',
                },
                {
                  type: 'note',
                  text: 'Не привязывайте readiness к доступности чужих сервисов без защиты от каскада: если все поды одновременно решат, что они неготовы из-за упавшей БД, балансировка обнулится и отказ станет полным вместо частичного. Проверяйте в readiness собственные ресурсы (пул, кэш, прогретые индексы), а зависимость отражайте метрикой или флагом деградации, при котором сервис продолжает отвечать.',
                },
              ],
            },
            {
              id: 'k8-l5-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт, если readiness-проба начнёт падать у всех подов сервиса?',
                options: [
                  { id: 'a', text: 'Поды перезапустятся' },
                  { id: 'b', text: 'Поды будут исключены из endpoints, сервис останется без трафика' },
                  { id: 'c', text: 'Ничего не изменится' },
                  { id: 'd', text: 'Увеличится число реплик' },
                ],
                correct: ['b'],
                explanation:
                  'Readiness убирает под из списка endpoints сервиса. Поды продолжают работать, но трафик на них не идёт. Это правильное поведение при перегрузке: K8s не убивает поды, а перестаёт слать им запросы, пока они не восстановятся.',
              },
            },
            {
              id: 'k8-l5-s3',
              title: 'Типы проверок: httpGet, exec, tcpSocket, grpc',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Проба — это не только HTTP. Kubernetes умеет 4 типа проверок. Выбор зависит от того, что именно вы проверяете.' },
                {
                  type: 'table',
                  caption: 'Типы probe',
                  head: ['Тип', 'Как работает', 'Когда'],
                  rows: [
                    ['httpGet', 'HTTP GET на путь и порт, ожидает 2xx', 'Веб-приложения, API'],
                    ['exec', 'Запускает команду внутри контейнера, exit 0 = OK', 'БД (pg_isready), не-HTTP сервисы'],
                    ['tcpSocket', 'Открывает TCP-соединение, OK если порт открыт', 'Любой TCP-сервис (Redis, MySQL)'],
                    ['grpc', 'gRPC health check (K8s 1.24+)', 'gRPC-сервисы'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Примеры',
                  code: `# HTTP — самый частый
livenessProbe:
  httpGet:
    path: /healthz
    port: 8000

# exec — для БД
readinessProbe:
  exec:
    command: ["pg_isready", "-U", "postgres"]
  periodSeconds: 10

# TCP — для Redis
readinessProbe:
  tcpSocket:
    port: 6379

# gRPC — для микросервисов
livenessProbe:
  grpc:
    port: 9000`,
                },
                { type: 'note', text: 'httpGet — стандарт для веб/API. exec — для БД (pg_isready, mysqladmin ping). tcpSocket — «открыт ли порт» (не значит «сервис работает»). grpc — для gRPC-сервисов, с 1.24. На собеседовании junior DevOps: «какие типы probe знаете?» — 4 из этого списка.' },
                {
                  type: 'h3',
                  text: 'Поля пробы, которые чаще всего забывают',
                },
                {
                  type: 'p',
                  text: 'У каждой пробы есть initialDelaySeconds (пауза до первой проверки), periodSeconds, timeoutSeconds, successThreshold и failureThreshold. Два ограничения, на которых спотыкаются почти все: timeoutSeconds по умолчанию равна одной секунде, поэтому эндпоинт, отвечающий за 1,2 с под нагрузкой, будет стабильно «падать», а liveness — перезапускать здоровое приложение; successThreshold для liveness и startup обязана быть 1 (Kubernetes не примет другое), больше единицы допустимо только для readiness. httpGet умеет scheme (HTTPS), host (по умолчанию IP пода — удобно проверять через 127.0.0.1), httpHeaders (например, Host для виртуальных хостов) и path (по умолчанию /); порт можно указывать по имени, тогда смена номера не потребует правки манифеста. gRPC-проба работает только если сервис реализует стандартный grpc.health.v1.Health, иначе она будет падать всегда — независимо от состояния приложения.',
                },
                {
                  type: 'code',
                  caption: 'Все четыре типа с полным набором полей',
                  lang: 'yaml',
                  code: 'containers:\n  - name: web\n    ports:\n      - name: http\n        containerPort: 8000\n    startupProbe:\n      httpGet: { path: /healthz, port: http }\n      periodSeconds: 5\n      failureThreshold: 30\n    livenessProbe:\n      httpGet:\n        path: /healthz\n        port: http\n        httpHeaders:\n          - name: Host\n            value: internal.example.com\n      timeoutSeconds: 3        # по умолчанию 1 с — слишком мало\n      periodSeconds: 10\n      failureThreshold: 3\n    readinessProbe:\n      httpGet: { path: /ready, port: http }\n      successThreshold: 2      # антифлап: два успеха подряд\n      periodSeconds: 5\n\n# exec — когда HTTP-эндпоинта нет (пример для контейнера с БД)\n#   livenessProbe:\n#     exec:\n#       command: ["pg_isready", "-U", "app", "-d", "app"]\n#     periodSeconds: 10\n\n# tcpSocket — проверяет только, что порт открыт\n#   readinessProbe:\n#     tcpSocket: { port: 6379 }\n\n# grpc — сервис должен реализовывать grpc.health.v1.Health\n#   readinessProbe:\n#     grpc: { port: 9090 }',
                },
                {
                  type: 'note',
                  text: 'exec-проба запускает новый процесс внутри контейнера на каждом периоде: при periodSeconds: 5 это двенадцать форков в минуту, а если PID 1 не реагирует на SIGCHLD, в контейнере копятся зомби и исчерпывается PID namespace. Для HTTP-сервисов httpGet дешевле и точнее, для tcpSocket помните, что открытый порт означает лишь «процесс слушает», а не «сервис работает»: приложение может принимать соединения и отвечать ошибкой.',
                },
              ],
            },
            {
              id: 'k8-l5-s4',
              title: 'startupProbe: зачем и когда',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'startupProbe — для «медленно стартующих» приложений (JVM, ML-модели, большие кэши). Пока она не прошла, liveness не запускается: K8s даёт приложению время на прогрев, а не перезапускает его каждые 10 секунд.' },
                {
                  type: 'list',
                  items: [
                    'startupProbe → livenessProbe → readinessProbe (порядок)',
                    'startupProbe: failureThreshold × periodSeconds = максимум времени на старт',
                    'Без startupProbe: JVM стартует 60 сек, liveness с periodSeconds: 10 убивает через 30',
                    'С startupProbe: K8s ждёт 30 × 2 = 60 сек (failureThreshold × periodSeconds)',
                    'Один раз прошла — больше не запускается (только при рестарте контейнера)',
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'startupProbe для JVM',
                  code: `startupProbe:
  httpGet:
    path: /healthz
    port: 8080
  failureThreshold: 30      # 30 попыток
  periodSeconds: 2          # каждые 2 сек
  # = до 60 сек на старт
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  periodSeconds: 10
  failureThreshold: 3       # 3 провала = 30 сек → restart`,
                },
                { type: 'note', text: 'Правило: если приложение стартует > 30 сек — ставьте startupProbe. Иначе liveness будет убивать его на старте. Классический инцидент: «JVM в K8s перезапускается каждые 30 сек» — забыли startupProbe. На собеседовании middle DevOps это спрашивают.' },
                {
                  type: 'h3',
                  text: 'Бюджет на старт и почему liveness его не заменяет',
                },
                {
                  type: 'p',
                  text: 'Время на старт задаётся произведением periodSeconds × failureThreshold: periodSeconds: 10 и failureThreshold: 18 дают три минуты, а periodSeconds: 5 с failureThreshold: 30 — две с половиной. Таймаут одной попытки (timeoutSeconds) входит внутрь периода и отдельного бюджета не добавляет, поэтому рассчитывать надо по периоду. Пока startupProbe не завершилась успешно, liveness не выполняется вообще — именно это защищает медленно стартующий процесс от перезапуска по кругу. После первого успеха startupProbe больше не запускается до перезапуска контейнера, а счётчик провалов liveness начинается с нуля. Исчерпание failureThreshold означает, что kubelet убивает контейнер и применяет restartPolicy: под уходит в CrashLoopBackOff с нарастающей паузой, а не «висит вечно» — что важно, потому что «вечный Pending» маскирует проблему. Пока startupProbe идёт, readiness тоже не проходит, поэтому трафик на недогретый под не пойдёт — отдельная настройка для этого не нужна.',
                },
                {
                  type: 'code',
                  caption: 'Триада для JVM: старт до 120 с, дальше — обычный контроль',
                  lang: 'yaml',
                  code: 'startupProbe:\n  httpGet: { path: /actuator/health/liveness, port: 8080 }\n  periodSeconds: 5\n  failureThreshold: 24        # бюджет 120 с\n  timeoutSeconds: 2\n\nlivenessProbe:\n  httpGet: { path: /actuator/health/liveness, port: 8080 }\n  periodSeconds: 10\n  failureThreshold: 3         # реакция ~30 с\n  timeoutSeconds: 2\n\nreadinessProbe:\n  httpGet: { path: /actuator/health/readiness, port: 8080 }\n  periodSeconds: 5\n  failureThreshold: 2\n  timeoutSeconds: 2',
                },
                {
                  type: 'note',
                  text: 'Не пытайтесь решить ту же задачу большим initialDelaySeconds у liveness: вы либо даёте лишнее время каждому старту (и не замечаете зависание), либо всё равно убиваете медленный старт, потому что реальное время плавает. StartupProbe — единственный механизм, который отделяет «ещё не стартовал» от «стартовал и умер».',
                },
              ],
            },
            {
              id: 'k8-l5-s5',
              title: 'Проверь себя: startupProbe',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Приложение (JVM) стартует 60 секунд. liveness с periodSeconds: 10 и failureThreshold: 3. Что произойдёт без startupProbe?',
                options: [
                  { id: 'a', text: 'Ничего, liveness подождёт' },
                  { id: 'b', text: 'Liveness убьёт контейнер через 30 сек (3 × 10), JVM не успеет стартовать — бесконечный рестарт' },
                  { id: 'c', text: 'Kubernetes автоматически добавит startupProbe' },
                  { id: 'd', text: 'Readiness решит проблему' },
                ],
                correct: ['b'],
                explanation:
                  'Liveness не знает про «медленный старт»: 3 провала × 10 сек = 30 сек, контейнер убит. JVM не успела — рестарт — снова 30 сек — снова убийство. Бесконечный CrashLoop. Решение — startupProbe с failureThreshold × periodSeconds ≥ 60.',
              },
            },
          ],
        },
        {
          id: 'k8-l6',
          title: 'Resource requests/limits и HPA',
          minutes: 30,
          steps: [
            {
              id: 'k8-l6-s1',
              title: 'Как K8s планирует и масштабирует',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'requests — то, что зарезервировано для пода. По ним scheduler выбирает узел: если на узле нет свободных requests, под туда не встанет. limits — потолок: превысил CPU — троттлинг, превысил память — OOMKilled.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'resources + HPA',
                  code: `spec:
  containers:
    - name: web
      resources:
        requests: { cpu: 100m, memory: 128Mi }
        limits:   { cpu: 500m, memory: 256Mi }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`,
                },
                { type: 'note', text: 'HPA масштабирует по среднему потреблению от requests. Если requests=cpu: 100m, а HPA target=70% — масштабирование начнётся, когда средний под потребляет 70m. Без requests HPA не работает вовсе.' },
                {
                  type: 'h3',
                  text: 'Единицы, allocatable и арифметика HPA',
                },
                {
                  type: 'p',
                  text: 'CPU измеряется в ядрах и тысячных: 1 — это один vCPU, 100m — 0,1 ядра, и это не процент загрузки, а гарантированная доля процессорного времени. Память — целые байты с суффиксами: Ki/Mi/Gi двоичные (1 Mi = 1 048 576 байт), K/M/G десятичные (1 M = 1 000 000 байт), поэтому 400M ≈ 381Mi — расхождение, из-за которого «одинаковые» requests в разных манифестах не совпадают. Планировщик смотрит на allocatable узла, а не на capacity: из ёмкости вычтены kube-reserved, system-reserved и eviction-hard, так что «на узле 8 GiB» не означает «8 GiB для подов». LimitRange в namespace подставляет дефолтные requests и limits там, где их забыли (без этого и планирование, и HPA ведут себя непредсказуемо), а ResourceQuota ограничивает суммарные requests, limits и количество объектов — при её наличии под без requests может быть отклонён на admission.',
                },
                {
                  type: 'p',
                  text: 'HPA — контроллер, который периодически (по умолчанию каждые 15 секунд) читает метрики из metrics API (metrics-server, Prometheus Adapter, KEDA) и считает desiredReplicas = ceil(currentReplicas × currentMetric / desiredMetric). Отсюда два следствия. Первое: масштабирование идёт относительно requests, поэтому без requests HPA не работает, а при заниженных requests срабатывает слишком рано. Второе: цель в процентах — это не загрузка узла, а среднее потребление пода относительно его собственных requests. Поведение сглажено: вверх по умолчанию можно расти сразу, вниз действует окно стабилизации 300 секунд, чтобы не «дёргаться» на всплесках; точные правила задаются в behavior (stabilizationWindowSeconds, selectPolicy, policies). Память как метрика для HPA плоха: приложение не возвращает её операционной системе, поэтому после всплеска реплики не уменьшатся, а лимит останется занятым.',
                },
                {
                  type: 'code',
                  caption: 'HPA на autoscaling/v2 с поведением и resources',
                  lang: 'yaml',
                  code: 'spec:\n  containers:\n    - name: web\n      resources:\n        requests: { cpu: 200m, memory: 256Mi }\n        limits:   { memory: 512Mi }        # CPU-лимит не ставим: throttling не нужен\n---\napiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: web\nspec:\n  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: web }\n  minReplicas: 3\n  maxReplicas: 20\n  metrics:\n    - type: Resource\n      resource:\n        name: cpu\n        target: { type: Utilization, averageUtilization: 70 }\n  behavior:\n    scaleDown:\n      stabilizationWindowSeconds: 300\n      policies:\n        - { type: Percent, value: 50, periodSeconds: 60 }\n    scaleUp:\n      policies:\n        - { type: Pods, value: 4, periodSeconds: 30 }',
                },
                {
                  type: 'note',
                  text: 'HPA масштабирует только те контроллеры, у которых есть replicas: с DaemonSet он несовместим, а масштабирование до нуля требует внешнего компонента (KEDA). И помните про запаздывание: метрики приходят с задержкой в десятки секунд, под стартует ещё десятки, поэтому HPA реагирует на всплеск за минуты — трафиковые пики нужно встречать заранее заданным минимумом реплик, а не надеждой на автопилот.',
                },
              ],
            },
            {
              id: 'k8-l6-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт с подом, если он потребляет больше memory, чем указано в limits?',
                options: [
                  { id: 'a', text: 'Ему будет выделено больше памяти' },
                  { id: 'b', text: 'Он будет убит (OOMKilled)' },
                  { id: 'c', text: 'Он замедлится (throttling)' },
                  { id: 'd', text: 'K8s автоматически поднимет limits' },
                ],
                correct: ['b'],
                explanation:
                  'Память несжимаема: превысил лимит — ядро убивает процесс (OOMKilled). CPU, наоборот, сжимаемый: превысил — троттлинг. Поэтому по памяти limits ставят аккуратно, а по CPU можно свободнее.',
              },
            },
            {
              id: 'k8-l6-s3',
              title: 'QoS-классы: как K8s решает, кого убить первым',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда на узле заканчивается память, kubelet выбирает, кого убить. Не «случайного» — по QoS-классу (Quality of Service). Это определяется соотношением requests и limits.' },
                {
                  type: 'table',
                  caption: 'Три QoS-класса',
                  head: ['Класс', 'Когда', 'Кого убивают первым'],
                  rows: [
                    ['Guaranteed', 'requests == limits для CPU и memory', 'Последним (самые защищённые)'],
                    ['Burstable', 'requests < limits (или заданы только requests)', 'Средним'],
                    ['BestEffort', 'Нет ни requests, ни limits', 'Первым (самые уязвимые)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'QoS на практике',
                  code: `# Guaranteed — БД, критичные сервисы
resources:
  requests: { cpu: 500m, memory: 1Gi }
  limits:   { cpu: 500m, memory: 1Gi }

# Burstable — обычные веб-сервисы
resources:
  requests: { cpu: 100m, memory: 128Mi }
  limits:   { cpu: 1,    memory: 512Mi }

# BestEffort — batch, dev (не для прода)
# (нет секции resources вообще)`,
                },
                { type: 'note', text: 'На собеседовании middle DevOps: «какие QoS-классы знаете?» — Guaranteed, Burstable, BestEffort. «Как защитить БД от OOMKilled при нехватке памяти на узле?» — «Guaranteed QoS: requests == limits». Это архитектурное решение, а не случайность.' },
                {
                  type: 'h3',
                  text: 'Как kubelet выбирает жертву при нехватке памяти',
                },
                {
                  type: 'p',
                  text: 'Класс вычисляется по всем контейнерам пода сразу, и одного исключения достаточно, чтобы весь под потерял Guaranteed: если хотя бы у одного контейнера requests не равны limits по CPU или по памяти (или одно из значений не задано), под становится Burstable. Гарантированный класс требует, чтобы каждый контейнер имел и requests, и limits, и чтобы они совпадали — причём для CPU и для памяти одновременно. Если задан только limit, apiserver подставит requests равным limit, и под тоже окажется Guaranteed. При нехватке памяти kubelet сначала эвиктит поды с наибольшим превышением запроса: BestEffort первыми, затем Burstable, потребляющие больше своего requests, и только потом Guaranteed; внутри класса решает PriorityClass, затем величина превышения. Параллельно ядро при OOM выбирает процесс по oom_score_adj, который kubelet выставляет из QoS: около -997 для Guaranteed, промежуточные значения для Burstable пропорционально доле requests, 1000 для BestEffort.',
                },
                {
                  type: 'table',
                  caption: 'QoS-класс, oom_score_adj и порядок эвикции',
                  head: ['Класс', 'Как получить', 'oom_score_adj', 'Порядок эвикции'],
                  rows: [
                    ['Guaranteed', 'requests = limits по cpu и memory во всех контейнерах', 'около −997', 'последним'],
                    ['Burstable', 'задан хотя бы один request/limit, но они не равны', '2…999, зависит от доли requests', 'после BestEffort'],
                    ['BestEffort', 'ни requests, ни limits не заданы', '1000', 'первым'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Guaranteed защищает от эвикции и от cgroup-OOM, но не от нехватки памяти на узле целиком: если сумма limits всех подов превышает физическую память, ядро всё равно выберет жертву и может убить даже Guaranteed-процесс. Поэтому overcommit нужно контролировать на уровне кластера (сумма requests по узлу, ResourceQuota), а Guaranteed держать для БД и критичных сервисов — это архитектурное решение, а не косметика манифеста.',
                },
              ],
            },
            {
              id: 'k8-l6-s4',
              title: 'Проверь себя: QoS',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой QoS-класс у пода, если requests.cpu=100m, limits.cpu=500m, requests.memory=128Mi, limits.memory=512Mi?',
                options: [
                  { id: 'a', text: 'Guaranteed' },
                  { id: 'b', text: 'Burstable' },
                  { id: 'c', text: 'BestEffort' },
                  { id: 'd', text: 'Нет QoS' },
                ],
                correct: ['b'],
                explanation:
                  'Burstable: requests < limits хоть по одному ресурсу. Guaranteed — только когда requests == limits для всех ресурсов. BestEffort — когда resources вообще нет. Burstable — самый частый класс для веб-сервисов.',
              },
            },
            {
              id: 'k8-l6-s5',
              title: 'Проверь себя: requests vs limits',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте параметр и его поведение',
                pairs: [
                  { left: 'requests', right: 'Резервируется, по нему scheduler выбирает узел' },
                  { left: 'limits.cpu', right: 'При превышении — троттлинг (замедление)' },
                  { left: 'limits.memory', right: 'При превышении — OOMKilled' },
                  { left: 'HPA target=70%', right: 'Масштабирование при среднем потреблении 70% от requests' },
                ],
                explanation:
                  'requests — бронь. limits.cpu — «душим» (сжимаемый). limits.memory — «убиваем» (несжимаемый). HPA target — % от requests. На собеседовании junior: «чем requests отличается от limits?» — это базовый вопрос.',
              },
            },
          ],
        },
        {
          id: 'k8-l7',
          title: 'Отладка: под не запускается',
          minutes: 35,
          steps: [
            {
              id: 'k8-l7-s1',
              title: 'Алгоритм из 5 шагов',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'kubectl get pods — какой статус? Pending, CrashLoopBackOff, ImagePullBackOff, Running?',
                    'kubectl describe pod <name> — секция Events внизу: там 90% ответов',
                    'kubectl logs <name> (и --previous для упавшего) — что приложение само говорит',
                    'kubectl exec -it <name> -- sh — живой ли контейнер, можно ли достучаться до зависимостей',
                    'kubectl get events --sort-by=.lastTimestamp -n <ns> — что происходит в namespace',
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Диагностика по статусам',
                  code: `Pending              → нет ресурсов / nodeSelector / taints / PVC не привязан
ImagePullBackOff      → опечатка в имени образа / нет imagePullSecret / registry недоступен
CrashLoopBackOff      → приложение падает при старте, смотри logs --previous
CreateContainerError  → проблема с volume, env, securityContext
Running, но не Ready  → readiness probe падает, смотри describe → Events
OOMKilled             → превышен memory limit, увеличь или оптимизируй`,
                },
                { type: 'note', text: 'Секция Events в describe pod почти всегда содержит прямую подсказку: "Insufficient cpu", "Failed to pull image", "Readiness probe failed: connection refused". Читайте снизу вверх — свежие события в конце.' },
                {
                  type: 'h3',
                  text: 'Расшифровка статусов: где искать причину',
                },
                {
                  type: 'table',
                  caption: 'Статусы ожидания и их причины',
                  head: ['Состояние', 'Что означает', 'Что смотреть'],
                  rows: [
                    ['ContainerCreating', 'sandbox создан, но не готовы CNI, том или образ', 'Events: FailedCreatePodSandBox (пул IP исчерпан), FailedMount'],
                    ['ErrImagePull / ImagePullBackOff', 'образ недоступен или нет прав', 'Events: 401 Unauthorized (нет imagePullSecret), not found (опечатка)'],
                    ['CreateContainerConfigError', 'нет ConfigMap или Secret, на которые ссылается под', 'Events: configmap "x" not found'],
                    ['CrashLoopBackOff', 'контейнер падает при старте, пауза между попытками', 'logs --previous, exit code, Last State'],
                    ['RunContainerError', 'процесс не удалось запустить: entrypoint, права, битый бинарник', 'describe → Events, логи до старта'],
                    ['Evicted', 'под вытеснен kubelet из-за давления на узел', 'status.reason, conditions узла (MemoryPressure, DiskPressure)'],
                    ['Terminating (застрял)', 'finalizer, недоступный узел или долгое завершение', 'finalizers в metadata, события узла'],
                    ['Completed', 'все контейнеры завершились с кодом 0', 'норма для Job, авария для Deployment'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Код выхода — самый информативный сигнал, и его редко смотрят. 0 — успех; 1 (и прочие малые числа) — ошибка приложения; 126 и 127 — файл не исполняем или не найден, то есть опечатка в command или в PATH; 137 = 128 + 9, SIGKILL — либо OOMKilled, либо исчерпан terminationGracePeriodSeconds; 143 = 128 + 15, SIGTERM — штатное завершение по удалению пода или провалу liveness. Пауза между перезапусками растёт экспоненциально: 10, 20, 40 секунд и далее до 5 минут, сбрасываясь после 10 минут успешной работы — поэтому CrashLoopBackOff означает именно состояние паузы, а не отдельную ошибку. События в кластере живут около часа по умолчанию, и если под падал ночью, к утру останутся только статус и счётчик RESTARTS; события нужно собирать в централизованный лог заранее. Секцию Events в describe читайте снизу вверх: свежие записи в конце.',
                },
                {
                  type: 'note',
                  text: 'Не начинайте диагностику с kubectl logs: если контейнер не создан (ContainerCreating, CreateContainerConfigError, ImagePullBackOff), логов не будет вовсе. Рабочий порядок — get pods (статус) → describe pod (Events) → logs --previous (что сказало приложение до смерти) → exec или kubectl debug (что видно изнутри).',
                },
              ],
            },
            {
              id: 'k8-l7-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Под в статусе CrashLoopBackOff. Куда смотреть в первую очередь?',
                options: [
                  { id: 'a', text: 'В логи предыдущего запуска: kubectl logs <pod> --previous' },
                  { id: 'b', text: 'В конфиг кластера' },
                  { id: 'c', text: 'Удалить и пересоздать под' },
                  { id: 'd', text: 'Перезапустить весь кластер' },
                ],
                correct: ['a'],
                explanation:
                  'CrashLoopBackOff — приложение падает при старте. Текущий контейнер уже мёртв, поэтому смотрим логи предыдущего инстанса через --previous. Удалить под бессмысленно: Deployment пересоздаст его, и он снова упадёт.',
              },
            },
            {
              id: 'k8-l7-s3',
              title: 'kubectl debug и ephemeral containers',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В поде может не быть shell (distroless) или нужных утилит (nslookup, curl, tcpdump). Тогда kubectl exec не поможет. Решение — kubectl debug с ephemeral container: в работающий под добавляется контейнер с инструментами, не меняя основной образ.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'kubectl debug',
                  code: `# 1. Добавить ephemeral-контейнер с shell в работающий под
kubectl debug -it myapp-pod \\
  --image=nicolaka/netshoot \\
  --target=myapp

# Внутри netshoot: nslookup, curl, dig, tcpdump, ss

# 2. Создать копию пода с другим образом (для отладки)
kubectl debug myapp-pod \\
  --copy-to=myapp-debug \\
  --image=ubuntu \\
  --share-processes \\
  -- sleep infinity

# 3. Отладка узла (node)
kubectl debug node/node1 -it --image=ubuntu`,
                },
                {
                  type: 'list',
                  items: [
                    'ephemeral container — добавляется в работающий под (не в spec)',
                    'nicolaka/netshoot — «швейцарский нож» (curl, dig, tcpdump, ss, nmap)',
                    '--target=myapp — видит процессы и сеть основного контейнера',
                    'kubectl debug --copy-to — копия пода с другим образом',
                    'kubectl debug node/... — отладка узла кластера',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle DevOps: «как отладить distroless-под без shell?» — «kubectl debug с ephemeral container, nicolaka/netshoot». Плохой ответ «kubectl exec sh» — sh там нет. Это критическое отличие в K8s 1.24+.' },
                {
                  type: 'h3',
                  text: 'Ephemeral containers: правила и ограничения',
                },
                {
                  type: 'p',
                  text: 'Отладочный контейнер добавляется в работающий под через subresource ephemeralcontainers и попадает в spec.ephemeralContainers, а не в шаблон: он исчезает вместе с подом и не удаляется отдельно. Ограничения продиктованы тем, что под уже запущен: нельзя задать ports, resources, пробы, lifecycle и нельзя поменять образ существующего контейнера. Сеть приложения доступна автоматически (общий network namespace), а чтобы видеть его процессы, нужен --target=<container> (общий PID namespace цели) или --share-processes у копии пода. Если менять живой под нельзя или рискованно, kubectl debug --copy-to создаёт копию с другим образом или дополнительным контейнером, а --set-image подменяет образ, не трогая исходный манифест. Для узлов есть kubectl debug node/<node>: он поднимает под с hostPID, hostNetwork и корнем узла в /host — оттуда видны логи kubelet и containerd.',
                },
                {
                  type: 'code',
                  caption: 'Три сценария отладки',
                  lang: 'bash',
                  code: '# 1. Дистрибутив без shell: инструменты в отдельном контейнере\nkubectl debug -it web-7d9f8c-x7k2p \\\n  --image=nicolaka/netshoot --target=web -- bash\n\n# внутри: curl, dig, ss, tcpdump, nslookup по сети основного контейнера\ncurl -sv http://postgres.default.svc.cluster.local:5432\ndig +short backend.default.svc.cluster.local\n\n# 2. Копия пода с другим образом (исходный не трогаем)\nkubectl debug web-7d9f8c-x7k2p --copy-to=web-debug \\\n  --image=busybox:1.36 --share-processes -- sleep 3600\n\n# 3. Отладка узла: корень смонтирован в /host\nkubectl debug node/worker-1 -it --image=busybox:1.36\n# chroot /host  -> journalctl -u kubelet, crictl ps',
                },
                {
                  type: 'note',
                  text: 'Копия пода наследует его метки, поэтому может попасть под selector Service и начать получать боевой трафик — на время отладки снимите метки или отлаживайте в отдельном namespace. И не оставляйте ephemeral-контейнеры в проде: они уходят только вместе с подом, а профиль sysadmin фактически даёт root на узле.',
                },
              ],
            },
            {
              id: 'k8-l7-s4',
              title: 'OOMKilled: почему и что делать',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'OOMKilled — контейнер превысил memory limit, ядро убило процесс. exit code 137 (128 + 9 = SIGKILL). Это не баг K8s — это защита узла от одного «прожорливого» пода.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Диагностика OOMKilled',
                  code: `# 1. Проверить, что OOMKilled
kubectl describe pod myapp-pod | grep -A2 "Last State"
# Last State: Terminated
#   Reason:   OOMKilled
#   Exit Code: 137

# 2. Проверить текущий memory limit
kubectl get pod myapp-pod -o jsonpath='{.spec.containers[0].resources.limits.memory}'
# 256Mi

# 3. Посмотреть фактическое потребление (если есть metrics-server)
kubectl top pod myapp-pod
# NAME        CPU(cores)   MEMORY(bytes)
# myapp-pod   10m          245Mi  ← близко к лимиту

# 4. Посмотреть историю (если Prometheus/Grafana)
# В Grafana: container_memory_usage_bytes{container="myapp"}`,
                },
                {
                  type: 'list',
                  items: [
                    'Причины: утечка памяти, мало лимита, тяжёлый запрос, кэш без ограничения',
                    'Решение 1: поднять лимит (если узел позволяет)',
                    'Решение 2: найти утечку (профилировщик, heap dump)',
                    'Решение 3: ограничить кэш (LRU, max_size)',
                    'Решение 4: увеличить requests, чтобы QoS был выше',
                  ],
                },
                { type: 'note', text: 'OOMKilled ≠ «плохой K8s». Это K8s защищает узел: без лимита один под съел бы всю память — упали бы все. Правильный ответ: «найти причину утечки, а не просто поднять лимит». На собеседовании middle DevOps проверяют именно это.' },
                {
                  type: 'h3',
                  text: 'Что именно считает memory limit',
                },
                {
                  type: 'p',
                  text: 'memory limit превращается в memory.max cgroup контейнера, и в эту величину входит не только RSS: ядро учитывает анонимную память, стеки, slab и page cache. Page cache под давлением освобождается, поэтому OOM наступает не от кэша, а от несбрасываемой анонимной памяти; но при жёстком лимите ядро может предпочесть убить процесс, а не ждать, пока оно само освободит страницы. Kubelet для эвикции и метрик использует working set = usage минус неактивный file cache, и именно эту величину показывают kubectl top pod и container_memory_working_set_bytes. Отсюда парадокс, ломающий ожидания: контейнер с лимитом 512Mi умирает при RSS 300Mi, если внутри интенсивно читается файловая система. Код 137 означает SIGKILL, но он же появляется при исчерпании terminationGracePeriodSeconds, когда контейнер не успел завершиться по SIGTERM. Поэтому смотреть надо Last State.Reason: OOMKilled или Error — лечение разное.',
                },
                {
                  type: 'table',
                  caption: 'Симптом → причина → действие',
                  head: ['Симптом', 'Вероятная причина', 'Что делать'],
                  rows: [
                    ['OOMKilled сразу после старта', 'лимит меньше реального потребления при инициализации (JVM heap + metaspace)', 'поднять лимит, задать MaxRAMPercentage'],
                    ['OOMKilled через часы или дни', 'утечка либо неограниченный кэш', 'профилировщик, heap dump, LRU-ограничение'],
                    ['Код 137 без OOMKilled', 'не уложились в grace period', 'preStop короче grace, корректный SIGTERM-хендлер'],
                    ['OOMKilled только на пиках', 'единичный тяжёлый запрос (сортировка, отчёт)', 'request ≈ limit, тяжёлое вынести в Job'],
                    ['Массовые Evicted на узле', 'сумма limits больше памяти узла', 'контроль overcommit, requests по факту'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Различайте два разных OOM. Cgroup-OOM убивает процесс при превышении memory.max контейнера — это видно как OOMKilled. Node-OOM наступает, когда кончилась память узла: ядро выбирает жертву по oom_score_adj, а в dmesg появляется Out of memory: Killed process. Второе опаснее, потому что может убить и Guaranteed-под, и сам kubelet, поэтому sum(limits) по узлу должна осознанно превышать его память лишь на контролируемую величину.',
                },
              ],
            },
            {
              id: 'k8-l7-s5',
              title: 'Проверь себя: отладка',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте статус пода и первое действие',
                pairs: [
                  { left: 'CrashLoopBackOff', right: 'kubectl logs --previous' },
                  { left: 'ImagePullBackOff', right: 'Проверить имя образа и imagePullSecret' },
                  { left: 'Pending', right: 'kubectl describe pod → Events (нет ресурсов / taint)' },
                  { left: 'OOMKilled', right: 'Поднять memory limit или найти утечку' },
                ],
                explanation:
                  'CrashLoop — логи прошлого запуска. ImagePull — образ/секрет. Pending — describe+Events. OOMKilled — лимит/утечка. На собеседовании junior DevOps: «под не запускается, что делать?» — это дерево решений.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m4 — Workload controllers (было k8-m4)
    // ─────────────────────────────────────────────
    {
      id: 'k8-b-m4',
      title: 'Workload controllers',
      lessons: [
        {
          id: 'k8-l8',
          title: 'StatefulSet: стабильная идентичность',
          minutes: 30,
          steps: [
            {
              id: 'k8-l8-s1',
              title: 'Чем StatefulSet отличается от Deployment',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Deployment создаёт поды с случайными именами (web-7d9f8c-x7k2p) и не гарантирует порядок запуска — они взаимозаменяемы. StatefulSet создаёт поды с предсказуемыми именами (web-0, web-1, web-2), запускает их по порядку и даёт каждому собственный стабильный сетевой идентификатор и volume. Это нужно для распределённых систем, где «кто я» и «мои данные» — важны.' },
                {
                  type: 'table',
                  caption: 'Deployment vs StatefulSet',
                  head: ['Свойство', 'Deployment', 'StatefulSet'],
                  rows: [
                    ['Имена подов', 'web-7d9f8c-x7k2p (случайные)', 'web-0, web-1, web-2 (стабильные)'],
                    ['Порядок создания', 'Параллельно', 'Строго по порядку: 0 → 1 → 2'],
                    ['Порядок удаления', 'Параллельно', 'Обратный: 2 → 1 → 0'],
                    ['Сеть', 'Один Service на всех', 'Headless Service + уникальный DNS на каждый под'],
                    ['Хранилище', 'Один общий PVC (если нужно)', 'Свой PVC на каждый под'],
                    ['Когда', 'Stateless: API, фронтенд', 'Stateful: БД, Kafka, ZooKeeper, Elasticsearch'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'StatefulSet для PostgreSQL',
                  code: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres-headless   # обязательно, см. ниже
  replicas: 3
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
          env:
            - name: POSTGRES_PASSWORD
              value: secret
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:      # шаблон PVC — по одному на под
    - metadata:
        name: data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 10Gi`,
                },
                { type: 'note', text: 'serviceName: postgres-headless — обязателен. Без него поды не получат DNS-имена. Headless Service (clusterIP: None) создаёт DNS-записи postgres-0.postgres-headless, postgres-1.postgres-headless — по одной на каждый под. Это позволяет приложению обращаться к конкретному поду (например, master-ноде Postgres).' },
                {
                  type: 'h3',
                  text: 'Обновления, масштабирование и судьба PVC',
                },
                {
                  type: 'p',
                  text: 'По умолчанию podManagementPolicy: OrderedReady — под i+1 создаётся только после того, как под i стал Ready, а при масштабировании вниз поды удаляются в обратном порядке, начиная с наибольшего номера. Это требование кворумных систем: второй узел не должен стартовать раньше первого. Parallel снимает ожидание и годится для систем без требований к порядку. Обновление тоже порядковое: контроллер идёт от наибольшего номера к наименьшему и останавливается, если очередной под не стал Ready. Параметр partition — штатный механизм канареечного обновления: обновляются только поды с ordinal >= partition, поэтому partition: 2 при трёх репликах оставляет два старых пода и один новый; снижая partition до нуля, вы докатываете остальные. С версии 1.27 доступна persistentVolumeClaimRetentionPolicy: она решает, удалять ли PVC при удалении StatefulSet (whenDeleted) и при масштабировании вниз (whenScaled); по умолчанию PVC не удаляются никогда, и именно это защищает данные.',
                },
                {
                  type: 'code',
                  caption: 'Канареечное обновление через partition и политика хранения PVC',
                  lang: 'yaml',
                  code: 'spec:\n  serviceName: postgres-headless\n  replicas: 3\n  podManagementPolicy: OrderedReady\n  updateStrategy:\n    type: RollingUpdate\n    rollingUpdate:\n      partition: 2              # обновляются только pod-2, затем снижаем partition\n  persistentVolumeClaimRetentionPolicy:\n    whenDeleted: Retain         # StatefulSet удалён — данные остаются\n    whenScaled: Delete          # при scale-down PVC убирается (осознанное решение)\n  template:\n    spec:\n      containers:\n        - name: postgres\n          image: postgres:16\n          volumeMounts:\n            - { name: data, mountPath: /var/lib/postgresql/data }\n  volumeClaimTemplates:\n    - metadata: { name: data }\n      spec:\n        accessModes: ["ReadWriteOnce"]\n        resources: { requests: { storage: 20Gi } }',
                },
                {
                  type: 'note',
                  text: 'Порядковый номер — это идентичность, а не номер реплики на замену: удалённый pod-1 пересоздаётся с тем же PVC и тем же DNS-именем, поэтому приложение обязано уметь продолжить работу с существующими данными, а не ждать пустого диска. Перед масштабированием вниз с удалением PVC снимите снапшот тома: восстановление из бэкапа БД занимает часы, восстановление тома — минуты.',
                },
              ],
            },
            {
              id: 'k8-l8-s2',
              title: 'Headless Service и DNS',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Headless Service для StatefulSet',
                  code: `apiVersion: v1
kind: Service
metadata:
  name: postgres-headless
spec:
  clusterIP: None       # ← headless
  selector:
    app: postgres
  ports:
    - port: 5432`,
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'DNS-записи в кластере',
                  code: `postgres-0.postgres-headless      → IP пода postgres-0
postgres-1.postgres-headless      → IP пода postgres-1
postgres-2.postgres-headless      → IP пода postgres-2
postgres-headless                 → IP всех подов (SRV-запись)

Приложение может подключаться к мастеру:
  psql -h postgres-0.postgres-headless -U admin`,
                },
                { type: 'note', text: 'С Headless Service клиент получает IP всех подов (round-robin через DNS). Приложение само решает, к кому идти. Для stateless-сервисов это редко нужно — обычный ClusterIP балансирует трафик. Для StatefulSet — Headless обязателен.' },
                {
                  type: 'h3',
                  text: 'Что реально отдают DNS-записи headless-сервиса',
                },
                {
                  type: 'p',
                  text: 'У headless-сервиса (clusterIP: None) нет виртуального IP, поэтому kube-proxy не создаёт для него правил вовсе, а DNS отдаёт набор A-записей — по одной на каждый готовый под. Именно это делает headless обязательным для StatefulSet: приложению нужны не «какие-то поды», а конкретные postgres-0, postgres-1, postgres-2, у каждого своя роль и свои данные. Резолвинг postgres-headless возвращает все адреса, и клиент выбирает сам; резолвинг postgres-0.postgres-headless возвращает ровно один адрес, и имя не меняется при пересоздании пода, хотя IP внутри может измениться. Для именованных портов CoreDNS публикует SRV-записи вида _http._tcp.postgres-headless.default.svc.cluster.local — ими пользуются драйверы MongoDB и клиенты Kafka. Флаг publishNotReadyAddresses: true включает в DNS и неготовые поды: это нужно на этапе бутстрапа, когда узлы ищут друг друга, но опасно для обычных сервисов, потому что трафик пойдёт на непрогретые процессы.',
                },
                {
                  type: 'code',
                  caption: 'Проверка записей изнутри кластера',
                  lang: 'bash',
                  code: '# Все поды сервиса (клиентское балансирование)\nnslookup postgres-headless.default.svc.cluster.local\n# Name: postgres-headless.default.svc.cluster.local\n# Address: 10.244.1.7\n# Address: 10.244.2.9\n# Address: 10.244.3.4\n\n# Конкретный под (стабильное имя при меняющемся IP)\ndig +short postgres-1.postgres-headless.default.svc.cluster.local\n# 10.244.2.9\n\n# SRV для именованного порта: приоритет, вес, порт, цель\ndig SRV _http._tcp.postgres-headless.default.svc.cluster.local +short',
                },
                {
                  type: 'note',
                  text: 'Headless не балансирует: приложение, открывшее одно соединение по имени сервиса, попадёт на один конкретный под и останется на нём. Если нужна равномерность, держите поверх тех же подов второй, обычный ClusterIP-сервис (два Service на один набор подов — нормальная практика) либо реализуйте переподключение на клиенте.',
                },
              ],
            },
            {
              id: 'k8-l8-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему для StatefulSet обязателен Headless Service (clusterIP: None)?',
                options: [
                  { id: 'a', text: 'Без него StatefulSet не запустится' },
                  { id: 'b', text: 'Он создаёт стабильные DNS-имена для каждого пода (postgres-0, postgres-1...)' },
                  { id: 'c', text: 'Он ускоряет сеть' },
                  { id: 'd', text: 'Он нужен только для TLS' },
                ],
                correct: ['b'],
                explanation:
                  'Headless Service не балансирует трафик, а даёт DNS-запись на каждый под: postgres-0.postgres-headless, postgres-1.postgres-headless и т.д. Без этого поды в StatefulSet не смогут найти друг друга по стабильным именам (нужно для репликации, кластеров).',
              },
            },
            {
              id: 'k8-l8-s4',
              title: 'PVC и volumeClaimTemplates: данные переживают под',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Главная ценность StatefulSet — данные переживают пересоздание пода. Каждый под получает свой PVC из шаблона volumeClaimTemplates. При удалении пода PVC остаётся, при пересоздании — подключается к тому же PVC.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Как это выглядит',
                  code: `# StatefulSet с 3 репликами создаёт:
kubectl get pvc
# NAME           STATUS   VOLUME                                     CAPACITY
# data-postgres-0  Bound    pvc-abc123...                              10Gi
# data-postgres-1  Bound    pvc-def456...                              10Gi
# data-postgres-2  Bound    pvc-ghi789...                              10Gi

# Удалить под postgres-0
kubectl delete pod postgres-0
# StatefulSet пересоздаст postgres-0
# → он подключится к data-postgres-0
# → данные сохранятся

# Удалить StatefulSet
kubectl delete statefulset postgres
# PVC data-postgres-0/1/2 ОСТАНУТСЯ (защита от потери данных)
# Удалять вручную:
kubectl delete pvc data-postgres-0 data-postgres-1 data-postgres-2`,
                },
                {
                  type: 'list',
                  items: [
                    'volumeClaimTemplates → по PVC на каждый под (data-postgres-0, 1, 2)',
                    'PVC переживают удаление пода и StatefulSet',
                    'При пересоздании под подключается к тому же PVC',
                    'Удалить PVC — только вручную (защита от потери данных)',
                    'StorageClass определяет, где физически лежит диск (EBS, GCE PD, локальный)',
                  ],
                },
                { type: 'note', text: 'Классический инцидент: «удалили StatefulSet с БД — данные пропали?» — «нет, PVC остались, но если удалите PVC — данные уйдут». На собеседовании middle DevOps: «как удалить StatefulSet с БД, не потеряв данные?» — «сначала бэкап, потом удалить StatefulSet (PVC остаются), проверить, что данные на месте, только потом — PVC».' },
                {
                  type: 'h3',
                  text: 'PV, StorageClass и CSI: путь от заявки до диска',
                },
                {
                  type: 'p',
                  text: 'PVC — заявка, PV — ресурс, StorageClass — способ его создать. При динамическом провижининге StorageClass ссылается на драйвер CSI, и тот создаёт диск в облаке или локальный том. Провижининг бывает двух режимов: Immediate (том создаётся сразу) и WaitForFirstConsumer (только когда появился под) — второй критичен для зональных дисков, иначе том окажется в зоне, где нет узла с этим подом, и под навсегда останется Pending. После использования том попадает под reclaimPolicy: Delete удаляет физический диск вместе с PVC, Retain оставляет том в состоянии Released — данные целы, но новый PVC к нему автоматически не привяжется, нужна ручная перепривязка или новый PV с тем же handle. Расширение возможно только при allowVolumeExpansion, а файловая система дорастает при следующем старте пода. CSI-драйвер в кластере — это node-плагин (DaemonSet, монтирует том на узле) плюс контроллерные sidecar-контейнеры: provisioner, attacher, resizer, snapshotter, которые общаются с API и с облаком.',
                },
                {
                  type: 'table',
                  caption: 'Режимы доступа и их типичные заблуждения',
                  head: ['Режим', 'Что разрешает', 'Нюанс'],
                  rows: [
                    ['ReadWriteOnce (RWO)', 'чтение-запись с одного узла', 'не «одним подом»: несколько подов на том же узле могут писать'],
                    ['ReadOnlyMany (ROX)', 'чтение со многих узлов', 'требует поддержки драйвера, редко в облаках'],
                    ['ReadWriteMany (RWX)', 'запись со многих узлов', 'только сетевые ФС (NFS, CephFS), не блочные диски'],
                    ['ReadWriteOncePod (RWOP)', 'запись ровно одним подом', 'появился в 1.27 как beta, гарантия на уровне пода'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'StorageClass с отложенным провижинингом и PVC',
                  lang: 'yaml',
                  code: 'apiVersion: storage.k8s.io/v1\nkind: StorageClass\nmetadata:\n  name: fast-ssd\nprovisioner: ebs.csi.aws.com\nparameters:\n  type: gp3\n  encrypted: "true"\nreclaimPolicy: Retain            # диск переживёт удаление PVC\nallowVolumeExpansion: true\nvolumeBindingMode: WaitForFirstConsumer\n---\napiVersion: v1\nkind: PVC\nmetadata:\n  name: data-postgres-0\nspec:\n  storageClassName: fast-ssd\n  accessModes: ["ReadWriteOnce"]\n  resources:\n    requests:\n      storage: 20Gi',
                },
                {
                  type: 'note',
                  text: 'Проверяйте не статус PVC, а события: Pending с событием provisioning failed означает проблему прав CSI-драйвера или отсутствие квоты в облаке, а Pending без событий — что PVC ждёт под (WaitForFirstConsumer). И помните, что StatefulSet при scale-down оставляет PVC: со временем они копят место и деньги, поэтому удаление осиротевших томов должно быть регламентной процедурой, а не ручной уборкой «когда заметим».',
                },
              ],
            },
            {
              id: 'k8-l8-s5',
              title: 'Проверь себя: PVC',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт с PVC при удалении StatefulSet с volumeClaimTemplates?',
                options: [
                  { id: 'a', text: 'Удалятся вместе со StatefulSet' },
                  { id: 'b', text: 'Останутся — данные сохранятся, удалять вручную' },
                  { id: 'c', text: 'StatefulSet нельзя удалить, пока есть PVC' },
                  { id: 'd', text: 'PVC удалятся только через kubectl delete pvc --all' },
                ],
                correct: ['b'],
                explanation:
                  'Это защита от случайной потери данных: StatefulSet удалили, PVC (и данные на дисках) остались. Приходится удалять вручную через kubectl delete pvc data-postgres-0, data-postgres-1 и т.д.',
              },
            },
          ],
        },
        {
          id: 'k8-l9',
          title: 'DaemonSet: по одному поду на узел',
          minutes: 25,
          steps: [
            {
              id: 'k8-l9-s1',
              title: 'Зачем DaemonSet',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'DaemonSet гарантирует, что на каждом узле кластера (или на выбранных узлах) запущена ровно одна копия пода. Когда узел добавляется — DaemonSet создаёт на нём под. Когда узел удаляется — под удаляется. Используется для системных агентов, которые должны быть везде.' },
                {
                  type: 'list',
                  items: [
                    'Сбор логов: fluent-bit, fluentd, filebeat — по одному на узел',
                    'Мониторинг: node-exporter — метрики узла (CPU, RAM, диск)',
                    'Сеть: Calico, Cilium, kube-proxy — сетевые плагины',
                    'Хранилища: Ceph, GlusterFS — демоны хранилища',
                    'Безопасность: Falco, Tetragon — runtime-защита',
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'DaemonSet для node-exporter',
                  code: `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-exporter
  namespace: monitoring
spec:
  selector:
    matchLabels:
      app: node-exporter
  template:
    metadata:
      labels:
        app: node-exporter
    spec:
      hostNetwork: true        # использует сеть узла
      hostPID: true            # видит процессы узла
      tolerations:             # разрешает запуск на master-нодах
        - operator: Exists
      containers:
        - name: node-exporter
          image: prom/node-exporter:latest
          ports:
            - containerPort: 9100
              hostPort: 9100
          volumeMounts:
            - name: proc
              mountPath: /host/proc
              readOnly: true
      volumes:
        - name: proc
          hostPath:
            path: /proc`,
                },
                { type: 'note', text: 'tolerations с operator: Exists обязательны, если хотите, чтобы DaemonSet запускался и на master-нодах. По умолчанию master имеют taint node-role.kubernetes.io/control-plane:NoSchedule — обычные поды туда не попадают.' },
                {
                  type: 'h3',
                  text: 'Как DaemonSet попадает на каждый узел',
                },
                {
                  type: 'p',
                  text: 'DaemonSet не расставляет поды «вручную»: контроллер создаёт под для каждого подходящего узла, а привязку выполняет обычный kube-scheduler, используя сгенерированную nodeAffinity на metadata.name этого узла. Поэтому на DaemonSet действуют taints, и для стандартных проблем узла (not-ready, unreachable, disk-pressure, memory-pressure, pid-pressure, unschedulable, network-unavailable) контроллер добавляет tolerations сам, а вот node-role.kubernetes.io/control-plane требует явной toleration. Отсюда вывод: «DaemonSet не запустился на одном узле» почти всегда означает либо taint без toleration, либо nodeSelector или affinity, отсекающие узел, — и в kubectl describe pod это видно как FailedScheduling с точной причиной. Системные DaemonSet обычно работают с hostNetwork: true и hostPath, потому что им нужны сеть узла и его файловые системы (/var/log, /proc, /sys), а priorityClassName: system-node-critical защищает их от вытеснения при нехватке ресурсов.',
                },
                {
                  type: 'code',
                  caption: 'DaemonSet, который встаёт и на control-plane узлы',
                  lang: 'yaml',
                  code: 'apiVersion: apps/v1\nkind: DaemonSet\nmetadata:\n  name: node-exporter\n  namespace: monitoring\nspec:\n  selector:\n    matchLabels: { app: node-exporter }\n  updateStrategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxUnavailable: 10%       # не 1, если узлов много\n  template:\n    metadata:\n      labels: { app: node-exporter }\n    spec:\n      hostNetwork: true\n      priorityClassName: system-node-critical\n      tolerations:\n        - operator: Exists      # терпеть все taints, включая control-plane\n      containers:\n        - name: node-exporter\n          image: prom/node-exporter:v1.8.0\n          args: ["--path.procfs=/host/proc", "--path.sysfs=/host/sys"]\n          resources:\n            requests: { cpu: 50m, memory: 64Mi }\n            limits:   { memory: 128Mi }\n          volumeMounts:\n            - { name: proc, mountPath: /host/proc, readOnly: true }\n            - { name: sys,  mountPath: /host/sys,  readOnly: true }\n      volumes:\n        - { name: proc, hostPath: { path: /proc } }\n        - { name: sys,  hostPath: { path: /sys } }',
                },
                {
                  type: 'note',
                  text: 'Количество подов DaemonSet равно числу подходящих узлов, и поле replicas здесь отсутствует: при добавлении узла под появится сам, при удалении — исчезнет. Отдельная ловушка — CNI как DaemonSet: чтобы под сетевого плагина запустился, ему нужна сеть, которой ещё нет, поэтому такие поды ставят с hostNetwork: true и широкими tolerations, иначе получается курица и яйцо и узел навсегда остаётся NotReady.',
                },
              ],
            },
            {
              id: 'k8-l9-s2',
              title: 'Как ограничить узлы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Только на узлы с GPU',
                  code: `spec:
  template:
    spec:
      nodeSelector:
        accelerator: nvidia-gpu
      # или через nodeAffinity для более сложных условий
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: node-type
                    operator: In
                    values: [gpu-worker, ml-worker]`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Управление обновлениями DaemonSet',
                  code: `# RollingUpdate (по умолчанию) — по одному поду за раз
kubectl set image daemonset/node-exporter \\
  node-exporter=prom/node-exporter:v1.8.0

# Статус
kubectl rollout status daemonset/node-exporter
kubectl rollout undo daemonset/node-exporter

# OnDelete — обновляется только при ручном удалении пода
# (полезно, если не хотите дёргать сетевые плагины автоматически)`,
                },
                { type: 'note', text: 'DaemonSet не использует replicas — количество подов равно количеству подходящих узлов. Если у вас 10 узлов — будет 10 подов. Нет смысла указывать replicas: 5.' },
                {
                  type: 'h3',
                  text: 'Пять механизмов размещения и когда какой нужен',
                },
                {
                  type: 'table',
                  caption: 'Кто чем управляет при размещении пода',
                  head: ['Механизм', 'Кто настраивает', 'Что делает', 'Типичный случай'],
                  rows: [
                    ['nodeSelector', 'автор пода', 'точное совпадение метки узла', 'accelerator: nvidia-gpu'],
                    ['nodeAffinity', 'автор пода', 'required или preferred, операторы In/NotIn/Exists, matchFields', 'зоны, типы железа, конкретный узел'],
                    ['taints / tolerations', 'администратор узла', 'узел отталкивает поды без toleration', 'выделенные узлы, control-plane'],
                    ['podAffinity / antiAffinity', 'автор пода', 'размещение относительно других подов', 'разнести реплики по зонам'],
                    ['topologySpreadConstraints', 'автор пода', 'равномерность по topologyKey с допуском maxSkew', 'HA без жёстких пар'],
                  ],
                },
                {
                  type: 'p',
                  text: 'nodeSelector — одно условие по метке, и его достаточно в большинстве случаев; affinity добавляет жёсткий и мягкий варианты, причём суффикс IgnoredDuringExecution означает, что правила проверяются только при размещении: если метки узла потом изменятся, под не выселят. Taints работают наоборот — узел говорит «не приходите», а toleration отвечает «мне можно». Эффекты: NoSchedule (не размещать новые поды), PreferNoSchedule (мягкий запрет), NoExecute (выселить уже работающие и не размещать новые); tolerationSeconds задаёт, сколько под может оставаться на узле после появления taint — так работает стандартная toleration на node.kubernetes.io/unreachable с 300 секундами. topologySpreadConstraints задаёт maxSkew при заданном topologyKey: maxSkew: 1 по topology.kubernetes.io/zone с whenUnsatisfiable: DoNotSchedule означает, что разница в числе подов между зонами не превысит одного, а ScheduleAnyway делает это пожеланием. Inter-pod affinity дорог планировщику (в худшем случае квадратичен по числу подов) и на больших кластерах заметно замедляет размещение — предпочитайте topologySpread и antiAffinity по topologyKey. И помните: если задать nodeName напрямую, под обойдёт планировщик — так запускаются статические поды, и проверок на ресурсы, taints и affinity не будет.',
                },
                {
                  type: 'code',
                  caption: 'Равномерность по зонам плюс разрешение на выделенный узел',
                  lang: 'yaml',
                  code: 'spec:\n  topologySpreadConstraints:\n    - maxSkew: 1\n      topologyKey: topology.kubernetes.io/zone\n      whenUnsatisfiable: DoNotSchedule\n      labelSelector:\n        matchLabels: { app: web }\n  affinity:\n    nodeAffinity:\n      requiredDuringSchedulingIgnoredDuringExecution:\n        nodeSelectorTerms:\n          - matchExpressions:\n              - key: node.kubernetes.io/instance-type\n                operator: In\n                values: ["m6i.large", "m6i.xlarge"]\n      preferredDuringSchedulingIgnoredDuringExecution:\n        - weight: 80\n          preference:\n            matchExpressions:\n              - key: workload\n                operator: In\n                values: ["general"]\n  tolerations:\n    - key: dedicated\n      operator: Equal\n      value: web\n      effect: NoSchedule',
                },
                {
                  type: 'note',
                  text: 'Диагностика размещения всегда начинается с события FailedScheduling: в нём перечислены все узлы и причины отказа по каждому (Insufficient memory, node(s) had untolerated taint, node(s) didn\'t match Pod\'s node affinity). Если под висит в Pending, а события пусты, смотрите на квоту namespace и на то, не ждёт ли под PVC — планировщик в этом случае не может выбрать узел из-за непривязанного тома.',
                },
              ],
            },
            {
              id: 'k8-l9-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Сколько подов создаст DaemonSet, если в кластере 8 узлов, из которых 2 master с taint, а tolerations НЕ указаны?',
                options: [
                  { id: 'a', text: '8' },
                  { id: 'b', text: '6 (только на worker-нодах)' },
                  { id: 'c', text: '2 (только на master)' },
                  { id: 'd', text: '1' },
                ],
                correct: ['b'],
                explanation:
                  'Без tolerations поды DaemonSet не попадут на master-ноды (у них taint NoSchedule). Получится 6 подов на 6 worker-нодах. Если нужны на master — добавить tolerations с operator: Exists.',
              },
            },
            {
              id: 'k8-l9-s4',
              title: 'Сетевые плагины как DaemonSet',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Самый важный DaemonSet в кластере — CNI-плагин (Calico, Cilium, Flannel). Без него поды не могут общаться друг с другом. Он запускается как DaemonSet на каждом узле и настраивает сеть: маршруты, iptables, eBPF-программы.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'DaemonSet в кластере',
                  code: `# Все DaemonSet в кластере
kubectl get daemonsets -A
# NAMESPACE     NAME          DESIRED   CURRENT   READY
# kube-system   calico-node   3         3         3
# kube-system   kube-proxy    3         3         3
# monitoring    node-exporter 3         3         3
# logging       fluent-bit    3         3         3

# Если DaemonSet не на всех узлах — смотреть Events
kubectl describe daemonset calico-node -n kube-system`,
                },
                {
                  type: 'list',
                  items: [
                    'CNI (Calico, Cilium, Flannel) — DaemonSet на каждом узле',
                    'kube-proxy — DaemonSet (или eBPF-замена в Cilium)',
                    'node-exporter — DaemonSet для метрик узла',
                    'fluent-bit / filebeat — DaemonSet для логов',
                    'Если DaemonSet не на всех узлах — проверьте taints/tolerations',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle DevOps: «какой DaemonSet самый важный в кластере?» — «CNI-плагин (Calico, Cilium), без него нет сети». «Почему под не запускается на master?» — «taint, нужны tolerations». Это два классических вопроса.' },
                {
                  type: 'h3',
                  text: 'Что CNI делает на узле и почему без него нет сети',
                },
                {
                  type: 'p',
                  text: 'CNI — спецификация, а не продукт: при создании sandbox runtime вызывает бинарник из /opt/cni/bin с конфигурацией из /etc/cni/net.d и командами ADD или DEL, передавая путь к network namespace, идентификатор контейнера и сокет. Плагин выдаёт IP из пула узла (podCIDR, обычно /24 на узел из общего --cluster-cidr), создаёт veth-пару и маршруты. Дальше пакеты должны ходить между узлами, и здесь три принципиально разных подхода: оверлей (Flannel VXLAN, Calico IP-in-IP) инкапсулирует трафик и работает поверх любой сети, но съедает MTU и добавляет задержку; маршрутизация (Calico BGP) анонсирует podCIDR в сеть и обходится без инкапсуляции; eBPF (Cilium) обрабатывает трафик в ядре по картам и может заменить kube-proxy целиком. MTU здесь не деталь: при оверлее с MTU 1500 у пода реальный MTU 1450, и если этого не учесть, крупные ответы зависают при работающем ping — типичный симптом «curl висит на больших страницах, а мелкие запросы проходят».',
                },
                {
                  type: 'code',
                  caption: 'NetworkPolicy: default-deny плюс явные разрешения',
                  lang: 'yaml',
                  code: '# 1. Запретить весь входящий и исходящий трафик в namespace\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: { name: default-deny, namespace: prod }\nspec:\n  podSelector: {}\n  policyTypes: [Ingress, Egress]\n---\n# 2. Разрешить DNS (без этого «виснет» всё, включая резолвинг)\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: { name: allow-dns, namespace: prod }\nspec:\n  podSelector: {}\n  policyTypes: [Egress]\n  egress:\n    - to:\n        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }\n      ports:\n        - { protocol: UDP, port: 53 }\n        - { protocol: TCP, port: 53 }\n---\n# 3. Разрешить frontend ходить в api на порт 8000\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: { name: api-from-frontend, namespace: prod }\nspec:\n  podSelector: { matchLabels: { app: api } }\n  policyTypes: [Ingress]\n  ingress:\n    - from:\n        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: frontend } }\n          podSelector: { matchLabels: { app: web } }\n      ports:\n        - { protocol: TCP, port: 8000 }',
                },
                {
                  type: 'note',
                  text: 'NetworkPolicy — это фильтр на стороне CNI, а не файрвол внутри пода. Политики аддитивны: правил запрета не существует, есть только разрешения, и под изолирован по умолчанию, как только хотя бы одна политика выбрала его по podSelector. Если CNI не поддерживает политики (например, чистый Flannel), объект создастся без ошибки, но ничего не изменится — проверять надо трафиком, а не статусом объекта. И default-deny egress без разрешения DNS даёт картину «всё сломалось, но сеть работает»: соединения висят до таймаута на этапе резолвинга.',
                },
              ],
            },
            {
              id: 'k8-l9-s5',
              title: 'Проверь себя: DaemonSet',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте задачу и контроллер',
                pairs: [
                  { left: 'Сбор логов и метрик на каждом узле', right: 'DaemonSet' },
                  { left: 'Веб-приложение с 3 репликами', right: 'Deployment' },
                  { left: 'БД с 3 репликами и своими дисками', right: 'StatefulSet' },
                  { left: 'Ежедневный бэкап в 02:00', right: 'CronJob' },
                ],
                explanation:
                  'DaemonSet — «по одному на узел» (логи, метрики, CNI). Deployment — stateless с репликами. StatefulSet — stateful с дисками и идентичностью. На собеседовании junior DevOps: «какой контроллер для логов?» — DaemonSet.',
              },
            },
          ],
        },
        {
          id: 'k8-l10',
          title: 'Job и CronJob',
          minutes: 30,
          steps: [
            {
              id: 'k8-l10-s1',
              title: 'Job: одноразовая задача',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Job создаёт поды, которые должны успешно завершиться (exit 0) и после этого больше не перезапускаться. Используется для миграций БД, batch-обработки, однократных скриптов. Ключевое отличие от Deployment: Deployment поддерживает «сколько подов работает», Job — «сколько подов успешно завершилось».' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Job для миграции БД',
                  code: `apiVersion: batch/v1
kind: Job
metadata:
  name: db-migrate
spec:
  completions: 1          # сколько успешных завершений нужно
  parallelism: 1          # сколько подов работать одновременно
  backoffLimit: 3         # сколько раз повторить при падении
  ttlSecondsAfterFinished: 3600   # удалить через час после завершения
  template:
    spec:
      restartPolicy: OnFailure   # ← обязательно, не Always
      containers:
        - name: migrate
          image: myapp:1.4.2
          command: ["python", "manage.py", "migrate"]
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: url`,
                },
                {
                  type: 'list',
                  items: [
                    'restartPolicy: OnFailure или Never — обязательны для Job (Always запрещён)',
                    'completions — сколько успешных завершений нужно (для batch-обработки)',
                    'parallelism — сколько подов одновременно (для ускорения)',
                    'backoffLimit — сколько раз повторить, прежде чем считать Job проваленным',
                    'ttlSecondsAfterFinished — автоудаление после завершения (иначе копятся)',
                  ],
                },
                { type: 'note', text: 'parallelism + completions = «сколько параллельно» × «сколько всего». Например, completions: 100, parallelism: 10 — 100 задач, по 10 одновременно. Классический паттерн для batch-обработки: каждый под берёт задачу из очереди (SQS, Redis).' },
                {
                  type: 'h3',
                  text: 'Кто и когда считает Job завершённым',
                },
                {
                  type: 'p',
                  text: 'Job завершён, когда число успешных подов достигло completions (если оно задано) либо — при незаданном completions — когда успех любого пода сигнализирует об успехе всей работы, как это определено в API. parallelism ограничивает одновременность, но не общее количество. completionMode: Indexed (1.21+) даёт каждому поду индекс от 0 до completions−1 в переменной JOB_COMPLETION_INDEX: это штатный способ шардировать работу без внешней очереди — под с индексом 3 обрабатывает свой диапазон и завершается. Ошибки считаются по backoffLimit (по умолчанию 6), после чего Job помечается Failed, но уже созданные поды автоматически не удаляются. podFailurePolicy (1.25+) избавляет от бессмысленных повторов: например, FailJob при коде 42 и Ignore при коде 1, чтобы заведомо безнадёжная попытка не съедала лимит. activeDeadlineSeconds ограничивает время всей работы, ttlSecondsAfterFinished удаляет Job вместе с подами через N секунд, suspend: true создаёт Job «на паузе» для запуска позже.',
                },
                {
                  type: 'p',
                  text: 'restartPolicy в Job допускает только OnFailure или Never, и выбор меняет диагностику. OnFailure перезапускает контейнер внутри того же пода: имя и IP сохраняются, логи предыдущих попыток остаются в том же поде, но растёт счётчик RESTARTS. Never создаёт новый под на каждую попытку: удобнее для аудита (каждый запуск — отдельный под и отдельные логи), но namespace засоряется, и без ttlSecondsAfterFinished поды копятся. Always для Job запрещён на уровне валидации, потому что с ним под никогда не завершится. Sidecar в Job — отдельная ловушка: обычный контейнер, работающий вечно, не даст поду завершиться, и Job будет висеть до activeDeadlineSeconds; с версии 1.29 эту задачу решают нативные sidecar (init-контейнер с restartPolicy: Always), которые завершаются вместе с основным контейнером.',
                },
                {
                  type: 'code',
                  caption: 'Индексированный Job с политикой ошибок и автозачисткой',
                  lang: 'yaml',
                  code: 'apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: reshard\nspec:\n  completions: 20\n  parallelism: 5\n  completionMode: Indexed        # каждому поду свой JOB_COMPLETION_INDEX\n  backoffLimit: 4\n  activeDeadlineSeconds: 3600    # вся работа не дольше часа\n  ttlSecondsAfterFinished: 600   # удалить через 10 минут после завершения\n  podFailurePolicy:\n    rules:\n      - action: FailJob\n        onExitCodes: { containerName: worker, operator: In, values: [42] }\n      - action: Ignore\n        onExitCodes: { containerName: worker, operator: In, values: [1] }\n  template:\n    spec:\n      restartPolicy: Never\n      containers:\n        - name: worker\n          image: registry.example.com/worker:2.1.0\n          command: ["sh", "-c", "exec /app/reshard --shard=$JOB_COMPLETION_INDEX"]',
                },
              ],
            },
            {
              id: 'k8-l10-s2',
              title: 'CronJob: по расписанию',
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
  schedule: "0 2 * * *"          # каждый день в 02:00
  concurrencyPolicy: Forbid       # не запускать новый, если предыдущий ещё идёт
  successfulJobsHistoryLimit: 3   # хранить 3 успешных Job
  failedJobsHistoryLimit: 1
  startingDeadlineSeconds: 300    # не запускать, если опоздали > 5 мин
  suspend: false                  # true — пауза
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
                  pg_dump -h postgres -U app appdb | \\
                  gzip > /backup/db-$(date +%F).sql.gz
              volumeMounts:
                - name: backup
                  mountPath: /backup
          volumes:
            - name: backup
              persistentVolumeClaim:
                claimName: backup-pvc`,
                },
                {
                  type: 'table',
                  caption: 'concurrencyPolicy',
                  head: ['Значение', 'Поведение'],
                  rows: [
                    ['Allow (по умолчанию)', 'Запускать новый, даже если предыдущий идёт'],
                    ['Forbid', 'Пропустить запуск, если предыдущий ещё не закончился'],
                    ['Replace', 'Убить предыдущий и запустить новый'],
                  ],
                },
                { type: 'note', text: 'CronJob schedule — в UTC (по умолчанию). Формат: минута час день_месяца месяц день_недели. "0 2 * * *" = 02:00 UTC ежедневно. Для локального времени используйте timeZone: "Europe/Moscow" (K8s 1.27+).' },
                {
                  type: 'h3',
                  text: 'Пропущенные запуски, история и часовые пояса',
                },
                {
                  type: 'p',
                  text: 'CronJob — тонкая обёртка: контроллер просыпается к ближайшему времени запуска, сверяет расписание и создаёт Job из jobTemplate, а после перезапуска контроллера пересчитывает всё, что было пропущено. Если control plane был недоступен, накопленные запуски подсчитываются, и при более чем 100 пропущенных CronJob не станет догонять расписание, а запишет ошибку Too many missed start times — поэтому в проде смотрят на события, а не только на статус. startingDeadlineSeconds задаёт окно, в котором опоздавший запуск ещё имеет смысл: без него Job создастся и с опозданием на час, что для бэкапа бессмысленно, а для отчёта вредно. successfulJobsHistoryLimit и failedJobsHistoryLimit (по умолчанию 3 и 1) чистят историю: без них namespace зарастает завершёнными подами, которые никто не читает. Расписание по умолчанию считается в UTC, а timeZone (с 1.27) переключает его на IANA-зону — при переходе на летнее время несуществующее локальное время пропускается, а повторяющееся выполняется один раз.',
                },
                {
                  type: 'table',
                  caption: 'Поля CronJob, которые стоит задать осознанно',
                  head: ['Поле', 'По умолчанию', 'Зачем менять'],
                  rows: [
                    ['schedule', '—', 'пять полей: минута, час, день месяца, месяц, день недели'],
                    ['timeZone', 'UTC', 'локальное время запуска без пересчёта в голове'],
                    ['concurrencyPolicy', 'Allow', 'Forbid для бэкапов, Replace для идемпотентных пересчётов'],
                    ['startingDeadlineSeconds', 'не задано', 'не запускать сильно опоздавшие задания'],
                    ['successfulJobsHistoryLimit', '3', 'сколько успешных Job хранить'],
                    ['failedJobsHistoryLimit', '1', 'сколько проваленных Job хранить для разбора'],
                    ['suspend', 'false', 'поставить расписание на паузу, не удаляя объект'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Бэкап: без наложений, локальное время, без догоняющих запусков',
                  lang: 'yaml',
                  code: 'apiVersion: batch/v1\nkind: CronJob\nmetadata:\n  name: postgres-backup\nspec:\n  schedule: "0 2 * * *"\n  timeZone: "Europe/Moscow"\n  concurrencyPolicy: Forbid\n  startingDeadlineSeconds: 600\n  successfulJobsHistoryLimit: 3\n  failedJobsHistoryLimit: 3\n  suspend: false\n  jobTemplate:\n    spec:\n      backoffLimit: 2\n      activeDeadlineSeconds: 1800\n      template:\n        spec:\n          restartPolicy: OnFailure\n          containers:\n            - name: backup\n              image: registry.example.com/pg-backup:1.3.0\n              envFrom:\n                - secretRef: { name: pg-backup }\n              resources:\n                requests: { cpu: 200m, memory: 256Mi }\n                limits:   { memory: 512Mi }',
                },
                {
                  type: 'note',
                  text: 'Не создавайте CronJob с schedule, который короче типичного времени выполнения, и не полагайтесь на concurrencyPolicy: Allow для задач, пишущих в одно место. Проверить расписание можно без ожидания: kubectl create job --from=cronjob/postgres-backup manual-1 запускает Job тем же шаблоном, и это же удобно для восстановления после сбоя.',
                },
              ],
            },
            {
              id: 'k8-l10-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие поля относятся к Job/CronJob, а не к Deployment?',
                options: [
                  { id: 'a', text: 'restartPolicy: OnFailure' },
                  { id: 'b', text: 'completions' },
                  { id: 'c', text: 'replicas' },
                  { id: 'd', text: 'backoffLimit' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'restartPolicy, completions и backoffLimit — специфичны для Job. replicas — поле Deployment/StatefulSet/ReplicaSet; в Job его нет (там completions + parallelism).',
              },
            },
            {
              id: 'k8-l10-s4',
              title: 'Паттерны параллельной обработки',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Job может обрабатывать batch-задачи параллельно. Три паттерна — в зависимости от того, откуда берутся задачи и сколько их.' },
                {
                  type: 'table',
                  caption: 'Паттерны Job',
                  head: ['Паттерн', 'completions + parallelism', 'Когда'],
                  rows: [
                    ['Один под', '1 + 1', 'Миграция БД, одноразовый скрипт'],
                    ['Фиксированное число', '10 + 10', 'Обработать 10 файлов, по 10 параллельно'],
                    ['Очередь', 'не задано + 5', 'Под берёт задачу из очереди (SQS, Redis) до пустой'],
                    ['CronJob', 'Job по расписанию', 'Бэкап, отчёты, очистка'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Job из очереди',
                  code: `spec:
  parallelism: 5
  # completions НЕ задан: Job считается завершённым, как только
  # ЛЮБОЙ под завершится с exit 0 — остальные будут остановлены.
  # Поэтому воркер должен выходить с ненулевым кодом, пока очередь не пуста.
  template:
    spec:
      containers:
        - name: worker
          image: myworker:1.0
          command: ["python", "worker.py"]
          # worker.py берёт задачу из SQS/Redis
          # и завершается (exit 0), только когда очередь пуста`,
                },
                { type: 'note', text: 'Паттерн «очередь» — стандарт для batch-обработки: 5 воркеров параллельно берут задачи из SQS/Redis. Если `completions` не задан, Job завершается при первом успешном поде, а остальные останавливаются — поэтому воркеры обязаны выходить с ошибкой, пока очередь не опустеет, иначе Job закроется раньше времени. Если нужно дождаться обработки всей очереди — используйте внешнюю координацию или индексный режим (completions + Indexed). На собеседовании middle DevOps это спрашивают.' },
                {
                  type: 'h3',
                  text: 'Очередь, индексы и идемпотентность',
                },
                {
                  type: 'p',
                  text: 'В паттерне очереди каждый под в цикле берёт задачу из внешней очереди (SQS, Redis, Kafka), обрабатывает её и подтверждает; когда очередь пуста, под завершается с кодом 0. Ключевая тонкость: при незаданном completions API определяет, что успех любого пода сигнализирует об успехе всего Job, поэтому корректность держится на том, что воркеры не выходят с нулём, пока не увидят пустую очередь, а падение с ненулевым кодом уходит в backoffLimit. Индексированный режим решает ту же задачу без внешней очереди: completions: N и completionMode: Indexed дают каждому поду свой JOB_COMPLETION_INDEX, и Job завершён, когда успешны все индексы — это устойчивее, потому что прогресс виден по числу успешных подов, и повтор подхватывает ровно свой диапазон.',
                },
                {
                  type: 'table',
                  caption: 'Паттерны и их гарантии',
                  head: ['Паттерн', 'Поля', 'Гарантия', 'Риск'],
                  rows: [
                    ['Один под', 'completions: 1, parallelism: 1', 'ровно один успешный запуск', 'нет повторов при падении узла'],
                    ['Фиксированное N', 'completions: N, parallelism: M', 'N успехов', 'часть работы может выполниться дважды'],
                    ['Индексы', 'completionMode: Indexed, completions: N', 'каждый индекс успешен хотя бы раз', 'нужен честный диапазон на индекс'],
                    ['Очередь', 'parallelism: M, completions не задан', 'работа до пустой очереди', 'ранний успех, если воркер вышел с нулём'],
                    ['CronJob', 'schedule + jobTemplate', 'периодичность', 'наложение запусков без concurrencyPolicy'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Любой Job может выполнить единицу работы дважды: под упал после записи, но до подтверждения, и retry повторил её. Поэтому задача обязана быть идемпотентной (UPSERT вместо INSERT, идемпотентный ключ, проверка «уже сделано»), а прогресс — фиксироваться во внешнем хранилище, иначе после падения Job на 90% работа начнётся с нуля. И не забывайте про лимиты: parallelism: 50 без requests и лимитов на внешний API — это не ускорение, а распределённый отказ по rate limit.',
                },
              ],
            },
            {
              id: 'k8-l10-s5',
              title: 'Проверь себя: параллелизм',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Job с parallelism: 5, completions: 100. Сколько подов будет работать одновременно и сколько всего нужно?',
                options: [
                  { id: 'a', text: '5 одновременно, 100 успешных завершений' },
                  { id: 'b', text: '100 одновременно, 5 успешных завершений' },
                  { id: 'c', text: '5 одновременно, 5 успешных завершений' },
                  { id: 'd', text: 'Нельзя задать оба параметра' },
                ],
                correct: ['a'],
                explanation:
                  'parallelism — «сколько одновременно». completions — «сколько всего успешных завершений». 5 одновременно, 100 всего. Классический паттерн batch-обработки: 100 задач, по 5 параллельно. Job завершится, когда все 100 успешно завершатся.',
              },
            },
          ],
        },
        {
          id: 'k8-l11',
          title: 'Какой контроллер выбрать',
          minutes: 25,
          steps: [
            {
              id: 'k8-l11-s1',
              title: 'Дерево решений',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Чек-лист',
                  code: `Приложение должно работать постоянно?
├── Да
│   ├── Есть ли состояние (БД, файлы, идентичность)?
│   │   ├── Да  → StatefulSet (postgres, kafka, zookeeper)
│   │   └── Нет → Deployment (API, фронтенд, воркеры)
│   └──
└── Нет
    ├── Нужно по одному поду на узел?  → DaemonSet (агенты, плагины)
    ├── Одноразовая задача?             → Job (миграция, batch)
    └── По расписанию?                  → CronJob (бэкап, отчёты)`,
                },
                {
                  type: 'table',
                  caption: 'Итоговая таблица',
                  head: ['Контроллер', 'Stateless?', 'Идентичность?', 'Порядок?', 'Типичное применение'],
                  rows: [
                    ['Deployment', 'Да', 'Нет', 'Нет', 'Веб-приложения, API, stateless-воркеры'],
                    ['StatefulSet', 'Нет', 'Да', 'Да', 'БД, Kafka, ZooKeeper, Elasticsearch'],
                    ['DaemonSet', '—', 'Нет', '—', 'Node-exporter, fluent-bit, CNI'],
                    ['Job', '—', '—', '—', 'Миграции, batch-обработка'],
                    ['CronJob', '—', '—', '—', 'Бэкапы, отчёты, очистка'],
                  ],
                },
                {
                  type: 'h3',
                  text: 'Оси, которых нет в дереве решений',
                },
                {
                  type: 'table',
                  caption: 'Требование → контроллер → причина',
                  head: ['Требование', 'Контроллер', 'Почему именно он'],
                  rows: [
                    ['стабильные имена и свой диск у каждого экземпляра', 'StatefulSet', 'идентичность и порядок вместо взаимозаменяемости'],
                    ['ровно один экземпляр на каждом узле', 'DaemonSet', 'нет replicas, есть привязка к узлу'],
                    ['одна успешная попытка и завершение', 'Job', 'цель — Completed, а не Running'],
                    ['периодический запуск', 'CronJob', 'генерирует Job по расписанию'],
                    ['stateless и горизонтальное масштабирование', 'Deployment', 'совместим с HPA и PDB'],
                    ['сложный жизненный цикл БД', 'Operator', 'доменная логика: failover, бэкапы, апгрейды'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Помимо «есть ли состояние» есть три оси. Первая — различимы ли экземпляры: Deployment исходит из полной взаимозаменяемости (любой под можно убить в любой момент), StatefulSet — из идентичности (у pod-1 своя роль и свой диск). Вторая — привязан ли экземпляр к машине: DaemonSet описывает «агент на каждом узле», остальные контроллеры описывают количество. Третья — жизненный цикл: Job и CronJob завершаются, остальные работают постоянно. Практические ограничения тоже важны при выборе: HPA работает через scale subresource у Deployment и StatefulSet, но не у DaemonSet; PodDisruptionBudget имеет смысл для Deployment и особенно для StatefulSet с кворумом, чтобы drain узла не убил большинство сразу; kubectl rollout поддерживает Deployment, StatefulSet и DaemonSet, но не Job, у которого своя логика повторов.',
                },
                {
                  type: 'note',
                  text: 'Если сомневаетесь между Deployment и StatefulSet, задайте вопрос иначе: можно ли этот под уничтожить и пересоздать на другом узле, не потеряв данные и не согласовав это с другими экземплярами? Если да — Deployment. Если нет — StatefulSet, и почти наверняка сверху нужен оператор, потому что сама по себе идентичность ещё не даёт работы с данными.',
                },
              ],
            },
            {
              id: 'k8-l11-s2',
              title: 'Практика: разбираем кейсы',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Интернет-магазин, фронтенд + API → Deployment',
                    'Redis в режиме кластера (3 ноды, каждая со своими данными) → StatefulSet',
                    'Микросервис, который перезапускается каждые 10 минут по крону → CronJob',
                    'Prometheus node-exporter (метрики на каждом узле) → DaemonSet',
                    'Одноразовая миграция схемы БД при деплое → Job',
                    'Kafka с 3 брокерами и партициями → StatefulSet',
                    'Nginx как reverse-proxy → Deployment (не StatefulSet, хотя «сервер» звучит солидно)',
                    'Fluent-bit (сбор логов со всех узлов) → DaemonSet',
                  ],
                },
                { type: 'note', text: 'Типичная ошибка новичков: «база данных в Kubernetes — это же Deployment!». Нет, БД в K8s — всегда StatefulSet. Она требует стабильного имени, стабильного диска и порядка запуска. Deployment не даёт ни того, ни другого, ни третьего.' },
                {
                  type: 'h3',
                  text: 'Пограничные случаи: почему ответ не очевиден',
                },
                {
                  type: 'table',
                  caption: 'Кейсы, где «по названию» выбирают неверно',
                  head: ['Задача', 'Контроллер', 'Обоснование'],
                  rows: [
                    ['Ingress-контроллер (nginx)', 'Deployment + Service', 'stateless прокси, масштабируется репликами, состояние в Ingress-объектах'],
                    ['cert-manager', 'Deployment', 'выпускает сертификаты в Secret, сам состояния не хранит'],
                    ['Сбор логов со всех узлов', 'DaemonSet', 'нужен доступ к файлам и сети конкретного узла'],
                    ['Обучение ML-модели', 'Job', 'работа конечна, важна успешность, а не доступность'],
                    ['Сервинг ML-модели', 'Deployment', 'постоянная работа, масштабирование по latency'],
                    ['Kafka из 3 брокеров', 'StatefulSet (+ оператор)', 'у каждого брокера свои логи и идентичность'],
                    ['Миграция схемы БД', 'Job (не initContainer)', 'должна выполниться один раз, а не в каждом поде'],
                    ['Очистка старых файлов', 'CronJob', 'периодичность и завершаемость'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Отдельно про миграции: initContainer кажется удобным («схема будет готова до старта приложения»), но при десяти репликах миграция запустится десять раз параллельно, а при неудаче заблокирует старт всех подов. Правильно — отдельный Job в пайплайне перед выкаткой: он завершается один раз, его результат видно, а при ошибке старый Deployment продолжает работать. Второй частый случай — «сервер, значит StatefulSet»: nginx, HAProxy, Envoy, любой прокси без собственных данных — это Deployment, потому что состояние у них в конфигурации и в объектах API, а не на диске. Третий — Redis: одиночный кеш это Deployment, Sentinel или Cluster с шардированием — StatefulSet и оператор, потому что там есть роли и адресация.',
                },
                {
                  type: 'note',
                  text: 'Финальная проверка любого выбора — мысленный эксперимент: удалите один под. Для Deployment это должно быть незаметно, для StatefulSet под вернётся с тем же именем и диском, для DaemonSet — на тот же узел, для Job под перезапустится и продолжит с последнего чекпоинта (если приложение его умеет), для CronJob следующий запуск придёт по расписанию. Если ожидаемое поведение не совпадает ни с одним описанием, вы выбрали не тот контроллер.',
                },
              ],
            },
            {
              id: 'k8-l11-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте задачу и контроллер',
                pairs: [
                  { left: 'Frontend на 3 реплики', right: 'Deployment' },
                  { left: 'PostgreSQL с 3 нодами', right: 'StatefulSet' },
                  { left: 'Сбор логов с каждого узла', right: 'DaemonSet' },
                  { left: 'Ежедневный бэкап', right: 'CronJob' },
                ],
                explanation:
                  'Deployment — stateless. StatefulSet — состояние и идентичность. DaemonSet — по одному на узел. CronJob — по расписанию. Это базовый выбор на собеседовании: не ошибитесь с БД в Deployment.',
              },
            },
            {
              id: 'k8-l11-s4',
              title: 'Операторы: когда контроллеров недостаточно',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Встроенные контроллеры (Deployment, StatefulSet) — универсальные. Но для сложных систем (Postgres, Kafka, Elasticsearch, Prometheus) нужна специфичная логика: репликация, failover, бэкапы, обновления. Это описывают в Operator — «custom controller» с domain-знанием.' },
                {
                  type: 'list',
                  items: [
                    'Operator = CRD (Custom Resource Definition) + Controller',
                    'CRD — новый тип объекта (например, kind: PostgresCluster)',
                    'Controller — reconciliation loop для CRD',
                    'Примеры: CloudNativePG (Postgres), Strimzi (Kafka), Elastic Cloud on K8s',
                    'Operator знает, как настроить репликацию, failover, бэкапы',
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'CRD PostgresCluster (CloudNativePG)',
                  code: `apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: postgres
spec:
  instances: 3
  storage:
    size: 10Gi
  backup:
    barmanObjectStore:
      destinationPath: s3://my-backups/postgres
      s3Credentials:
        accessKeyId:
          name: backup-creds
          key: ACCESS_KEY_ID`,
                },
                { type: 'note', text: 'На собеседовании senior DevOps: «как развернуть Postgres в K8s?» — плохой ответ «StatefulSet». Хороший: «оператор CloudNativePG или Zalando postgres-operator: он умеет репликацию, failover, бэкапы, обновления». StatefulSet — «кирпичики», оператор — «дом». В 2025 стандарт для БД в K8s — оператор.' },
                {
                  type: 'h3',
                  text: 'Что оператор делает, чего не умеет StatefulSet',
                },
                {
                  type: 'p',
                  text: 'StatefulSet даёт кирпичи: стабильные имена, отдельные диски, порядок запуска. Он не знает, что делать при расхождении данных между репликами, как выбрать мастер, как сделать point-in-time recovery, как обновить мажорную версию без ломающей совместимости схемы. Оператор добавляет именно это: CRD описывает желаемое состояние домена (instances: 3, storage: 20Gi, расписание бэкапов), а контроллер переводит его в Pods, PVC, Services и вызовы API базы, периодически проверяет здоровье кластера и лечит расхождения: promote или rejoin реплики, восстановление из бэкапа по требованию, поочерёдный апгрейд с проверкой каталога версий. Технически это обычный контроллер внутри кластера: informer на свой CRD, workqueue, reconciler, leader election для отказоустойчивости — то же, что делает kube-controller-manager, но для домена, которого нет в ядре Kubernetes.',
                },
                {
                  type: 'p',
                  text: 'Цена оператора — новая поверхность отказа и новые обязанности. CRD версионируются, и переход между версиями (conversion webhook) — отдельная работа при апгрейде. Оператор владеет созданными объектами, поэтому ручные правки его подов будут перезаписаны на следующем reconcile. У него широкие RBAC-права, нередко близкие к cluster-admin, и компрометация его пода означает компрометацию кластера. Наконец, оператор — это код, который нужно обновлять вместе с версией базы, а не «поставил и забыл». Поэтому в проде смотрят на зрелость: поддерживаемая матрица версий базы и Kubernetes, наличие проверенного upgrade path, тесты восстановления из бэкапа, а не только на количество звёзд на GitHub.',
                },
                {
                  type: 'code',
                  caption: 'Как убедиться, что оператор действительно работает',
                  lang: 'bash',
                  code: '# Какие CRD установлены и в каких версиях\nkubectl get crd | grep -i postgres\nkubectl explain cluster.spec.instances\n\n# Что оператор создал из вашего CR\nkubectl get clusters.postgresql.cnpg.io -n db\nkubectl get pods,pvc -n db -l cnpg.io/cluster=postgres\n\n# Кто лидер у оператора (если реплик больше одной)\nkubectl get lease -n cnpg-system\n\n# События оператора: апгрейды, failover, бэкапы\nkubectl logs -n cnpg-system deploy/cnpg-operator --tail=100\nkubectl get events -n db --sort-by=.lastTimestamp',
                },
                {
                  type: 'note',
                  text: 'Оператор не заменяет Helm-чарт: чарт устанавливает, оператор эксплуатирует. И оператор не отменяет бэкапы: контроллер умеет их запускать, но проверять восстановление на отдельном кластере всё равно людям, иначе «у нас есть бэкапы» остаётся утверждением без доказательства.',
                },
              ],
            },
            {
              id: 'k8-l11-s5',
              title: 'Проверь себя: операторы',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен Operator для PostgreSQL в Kubernetes, если есть StatefulSet?',
                options: [
                  { id: 'a', text: 'Он быстрее' },
                  { id: 'b', text: 'Operator знает domain-логику: репликация, failover, бэкапы, обновления — StatefulSet этого не умеет' },
                  { id: 'c', text: 'StatefulSet не работает с БД' },
                  { id: 'd', text: 'Operator заменяет K8s API' },
                ],
                correct: ['b'],
                explanation:
                  'StatefulSet даёт «кирпичики» (поды, PVC, DNS), но не знает, как настроить streaming replication, выбрать master, сделать failover, бэкап. Operator (CloudNativePG, Zalando) — это CRD + controller, который знает domain-логику. Для БД в K8s в 2025 стандарт — оператор.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m5 — Практикум (было k8-m10)
    // ─────────────────────────────────────────────
    {
      id: 'k8-b-m5',
      title: 'Практикум',
      lessons: [
        {
          id: 'k8-l29',
          title: 'Практика: поды, деплойменты, сервисы',
          minutes: 35,
          steps: [
            {
              id: 'k8-l29-s1',
              title: 'Что такое под',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое Pod в Kubernetes?',
                options: [
                  { id: 'a', text: 'Физический сервер' },
                  { id: 'b', text: 'Минимальная единица: один или несколько контейнеров' },
                  { id: 'c', text: 'Docker-образ' },
                  { id: 'd', text: 'База данных' },
                ],
                correct: ['b'],
                explanation: 'Pod — минимальная единица в K8s. Обычно один контейнер, но может быть несколько тесно связанных (sidecar).',
              },
            },
            {
              id: 'k8-l29-s2',
              title: 'Список подов',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда покажет все поды в текущем namespace?',
                accepted: ['kubectl get pods', 'kubectl get pod'],
                placeholder: 'kubectl ...',
                hint: 'get + pods',
                explanation: 'kubectl get pods — стандартная команда. С -o wide — больше информации, с -A — все namespace.',
              },
            },
            {
              id: 'k8-l29-s3',
              title: 'Порядок деплоя',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги деплоя приложения в правильном порядке',
                items: ['kubectl apply -f deployment.yaml', 'kubectl get pods', 'kubectl get svc', 'kubectl port-forward'],
                correct: ['kubectl apply -f deployment.yaml', 'kubectl get pods', 'kubectl get svc', 'kubectl port-forward'],
                explanation: 'Применили манифест → проверили поды → проверили сервис → пробросили порт для проверки.',
              },
            },
            {
              id: 'k8-l29-s4',
              title: 'Манифест Deployment',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в манифесте',
                text: 'apiVersion: apps/v1\n____: Deployment\nmetadata:\n  name: web\nspec:\n  ____: 3',
                blanks: [
                  { accepted: ['kind'], hint: 'тип объекта' },
                  { accepted: ['replicas'], hint: 'количество копий' },
                ],
                explanation: 'kind: Deployment — тип. replicas: 3 — три копии пода. Обязательные поля для любого манифеста.',
              },
            },
            {
              id: 'k8-l29-s5',
              title: 'Объекты K8s',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте объект и его роль',
                pairs: [
                  { left: 'Pod', right: 'Минимальная единица' },
                  { left: 'Deployment', right: 'Управление репликами' },
                  { left: 'Service', right: 'Стабильная точка входа' },
                  { left: 'Ingress', right: 'Маршрутизация L7' },
                ],
                explanation: 'Pod — единица, Deployment — реплики, Service — стабильный доступ, Ingress — маршрутизация по host/path.',
              },
            },
            {
              id: 'k8-l29-s6',
              title: 'Реплики по умолчанию',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько реплик создаст Deployment, если в манифесте не указано поле `replicas`?',
                correct: 1,
                explanation: 'По умолчанию replicas: 1. Если нужно больше — указывайте явно. Для HA-сервисов обычно 2+ реплики.',
              },
            },
            {
              id: 'k8-l29-s7',
              title: 'Probes',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие типы probes существуют в Kubernetes?',
                options: [
                  { id: 'a', text: 'liveness' },
                  { id: 'b', text: 'readiness' },
                  { id: 'c', text: 'startup' },
                  { id: 'd', text: 'performance' },
                ],
                correct: ['a', 'b', 'c'],
                explanation: 'liveness — жив ли процесс, readiness — готов ли принимать трафик, startup — стартовал ли. performance — не существует.',
              },
            },
            {
              id: 'k8-l29-s8',
              title: 'Типы Service',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, что верно для каждого типа Service',
                columns: ['ClusterIP', 'NodePort', 'LoadBalancer'],
                rows: [
                  { label: 'Доступен только внутри кластера', correct: ['ClusterIP'] },
                  { label: 'Открывает порт на каждом узле', correct: ['NodePort'] },
                  { label: 'Внешний IP через облако', correct: ['LoadBalancer'] },
                  { label: 'Тип по умолчанию', correct: ['ClusterIP'] },
                ],
                explanation: 'ClusterIP — только внутри, NodePort — порт на узлах (30000-32767), LoadBalancer — облачный LB. По умолчанию — ClusterIP.',
              },
            },
            {
              id: 'k8-l29-s9',
              title: 'Напишите манифест',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите Deployment-манифест: имя web, образ nginx:1.27, 3 реплики.',
                starterCode: 'apiVersion: apps/v1\nkind: Deployment\n',
                mustInclude: [
                  { pattern: 'kind:\\s*Deployment', message: 'Нужен kind: Deployment' },
                  { pattern: 'replicas:\\s*3', message: 'Нужно replicas: 3' },
                  { pattern: 'image:\\s*nginx:1\\.27', message: 'Нужен image: nginx:1.27' },
                  { pattern: 'name:\\s*web', message: 'Нужно name: web' },
                ],
                explanation: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels: {app: web}\n  template:\n    metadata: {labels: {app: web}}\n    spec:\n      containers:\n        - name: web\n          image: nginx:1.27',
              },
            },
            {
              id: 'k8-l29-s10',
              title: 'StatefulSet',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем StatefulSet отличается от Deployment?',
                options: [
                  { id: 'a', text: 'Быстрее работает' },
                  { id: 'b', text: 'Даёт стабильные имена подов и свой volume на каждый под' },
                  { id: 'c', text: 'Не поддерживает реплики' },
                  { id: 'd', text: 'Работает только с БД' },
                ],
                correct: ['b'],
                explanation: 'StatefulSet — для stateful-приложений (БД, Kafka): стабильные имена (web-0, web-1), свой PVC на каждый под, порядок запуска. Deployment — для stateless.',
              },
            },
            {
              id: 'k8-l29-s11',
              title: 'Тренажёр: диагностика пода в CrashLoopBackOff',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'sre@k8s-cluster:~$',
                    task: 'В кластере возникли проблемы с приложением. Выведите список подов, посмотрите события проблемного пода api-7d9f8c через describe и прочитайте логи его предыдущего упавшего инстанса (--previous).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Выведите список подов в текущем namespace',
                        acceptedPatterns: ['^kubectl\\s+get\\s+pods?(\\s+-o\\s+wide)?$'],
                        output: 'NAME         READY   STATUS             RESTARTS      AGE\napi-7d9f8c   0/1     CrashLoopBackOff   4 (20s ago)   3m',
                      },
                      {
                        instruction: 'Шаг 2: Посмотрите подробности и секцию Events пода api-7d9f8c',
                        acceptedPatterns: ['^kubectl\\s+describe\\s+pod(/|\\s+)api-7d9f8c$'],
                        output: 'State:          Waiting\n  Reason:       CrashLoopBackOff\nLast State:     Terminated\n  Reason:       Error\n  Exit Code:    1',
                      },
                      {
                        instruction: 'Шаг 3: Посмотрите логи предыдущего запуска пода api-7d9f8c (флаг --previous или -p)',
                        acceptedPatterns: [
                          '^kubectl\\s+logs\\s+api-7d9f8c\\s+(--previous|-p)$',
                          '^kubectl\\s+logs\\s+(--previous|-p)\\s+api-7d9f8c$',
                        ],
                        output: 'Error: missing required environment variable DATABASE_URL',
                      },
                    ],
                    solution: 'kubectl get pods\nkubectl describe pod api-7d9f8c\nkubectl logs api-7d9f8c --previous',
                    hint: 'Используйте kubectl get pods, затем kubectl describe pod api-7d9f8c и kubectl logs api-7d9f8c --previous.',
                  },
                },
                {
                  type: 'h3',
                  text: 'Как выглядит реальное расследование, а не перебор команд',
                },
                {
                  type: 'p',
                  text: 'CrashLoopBackOff — не диагноз, а ритм: контейнер стартует, падает, kubelet ждёт (10, 20, 40 секунд и далее до 5 минут) и повторяет. Первое, что нужно, — код выхода из Last State. 1 или 2: приложение само решило умереть — нет конфигурации, не поднялась зависимость, ошибка миграции. 137: SIGKILL, то есть либо OOMKilled, либо не уложились в terminationGracePeriodSeconds. 143: контейнер получил SIGTERM, значит под удаляют, сработал preStop или его убила liveness-проба — это штатное завершение, а не авария. 127: не найден бинарник, 126: нет права на исполнение — типичная история с томом, смонтированным с noexec или с чужим владельцем. Второй шаг — логи предыдущего запуска, причём не последние строки, а первые: приложение обычно пишет причину смерти в начале. Третий — describe: не падает ли readiness, нет ли FailedMount, не вытеснен ли под по памяти.',
                },
                {
                  type: 'p',
                  text: 'Частые причины по убыванию частоты: переопределены command или args и запускается не тот бинарник; отсутствует ConfigMap или Secret, на который ссылается под; контейнер работает от non-root, а том принадлежит root, и приложение не может писать в каталог; приложение слушает 127.0.0.1 вместо 0.0.0.0, проба не проходит, и liveness убивает здоровый процесс; реальная ошибка конфигурации (неверный DSN, неприменённая миграция). Самая быстрая проверка гипотезы о пробе — временно отключить liveness или поднять failureThreshold и посмотреть, живёт ли под дольше: если да, проблема не в приложении, а в проверке.',
                },
                {
                  type: 'code',
                  caption: 'Последовательность, которая даёт ответ',
                  lang: 'bash',
                  code: '# 1. Код выхода и причина последнего завершения\nkubectl get pod myapp-6d9f-2xk \\\n  -o jsonpath=\'{.status.containerStatuses[0].lastState.terminated.reason}{" "}{.status.containerStatuses[0].lastState.terminated.exitCode}{"\\n"}\'\n# OOMKilled 137   |   Error 1   |   Completed 0\n\n# 2. Логи предыдущего запуска, начало файла, а не хвост\nkubectl logs myapp-6d9f-2xk --previous | head -40\n\n# 3. События: FailedMount, probe failed, BackOff\nkubectl describe pod myapp-6d9f-2xk | sed -n \'/Events/,$p\'\n\n# 4. Что реально запускается: command, args, env, mounts\nkubectl get pod myapp-6d9f-2xk -o jsonpath=\'{.spec.containers[0].command} {.spec.containers[0].args}{"\\n"}\'\n\n# 5. Если контейнер падает слишком быстро для exec — копия с другим entrypoint\nkubectl debug myapp-6d9f-2xk --copy-to=myapp-shell --container=web \\\n  --image=busybox:1.36 -- sleep 3600',
                },
                {
                  type: 'note',
                  text: 'Backoff существует не для наказания, а чтобы мгновенно падающий под не занимал узел бесконечно, поэтому «увеличить backoffLimit» лечением не является. И не поднимайте memory limit вслепую: если код 137 не сопровождается OOMKilled, лимит ни при чём, а вы просто отдадите приложению больше памяти, которую оно не просило.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
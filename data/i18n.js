/* Palette, SDK metadata, bilingual UI strings, and hero layer definitions. */
(function () {
  "use strict";

  const parts = (window.STRATABOX_DATA_PARTS = window.STRATABOX_DATA_PARTS || {});

  const COLORS = {
    top: "#FF9F1D",
    mid: "#4090A5",
    bot: "#2E427C",
    wordmark: "#3A3E43",
  };

  const CLUSTER_HOST_EN =
    "Cluster environments: Cluster B — 10 × n2-standard-16 Spot Edges + 1 × 16-vCPU Control + 1 × 16-vCPU LoadGen (192 vCPUs / 768 GiB RAM; 160 Edge vCPUs / 640 GiB Edge RAM); Cluster A — 4 × n2-standard-32 Spot Edges (Intel Ice Lake, nested KVM). Host OS: Ubuntu 24.04 LTS (Linux 7.0.0-1018-gcp), 15.75 MiB 7.0.0-stratabox-microvm guest kernel, Firecracker v1.18.0, QEMU 8.2.2.";

  const CLUSTER_HOST_ZH =
    "多节点集群环境：集群 B 为 10 × n2-standard-16 Spot 计算节点 + 1 × 16 核控制面 + 1 × 16 核压测机（总计 192 vCPU / 768 GiB 内存；计算池 160 vCPU / 640 GiB）；集群 A 为 4 × n2-standard-32 Spot 节点（Intel Ice Lake，嵌套 KVM）。宿主机 Ubuntu 24.04 LTS（Linux 7.0.0-1018-gcp），15.75 MiB 7.0.0-stratabox-microvm 精简客机内核，Firecracker v1.18.0，QEMU 8.2.2。";

  const SDK_LANGUAGES = [
    {
      id: "python",
      label: "Python",
      highlight: "python",
      pkg: "stratabox",
      installCmd: "pip install stratabox",
      repo: "https://github.com/stratabox/stratabox-sdk-python",
      en: {
        summary:
          "Async StrataBoxClient and event-loop-safe SyncStrataBoxClient for verl, Harbor, TRL, and OpenRLHF — with sandbox.fork(), WebSocket PTY, preview_url(), and direct-Edge streams.",
      },
      zh: {
        summary:
          "提供异步 StrataBoxClient 与同步 SyncStrataBoxClient（原生适配 verl、Harbor、TRL 与 OpenRLHF），支持 sandbox.fork 分叉、WebSocket PTY、泛域名预览与直传字节流。",
      },
    },
    {
      id: "rust",
      label: "Rust",
      highlight: "rust",
      pkg: "stratabox-sdk",
      installCmd: "cargo add stratabox-sdk",
      repo: "https://github.com/stratabox/stratabox-sdk-rust",
      en: {
        summary:
          "Self-contained async tokio and reqwest (rustls) client with zero C/OpenSSL dependencies, cancel-safe WebSocket PTY, sandbox.fork(), preview URLs, and direct-Edge tickets.",
      },
      zh: {
        summary:
          "纯 Rust 异步客户端（tokio + reqwest rustls），零 C/OpenSSL 依赖，内置取消安全的 WebSocket PTY、sandbox.fork 分叉、端口预览与边缘直传票据。",
      },
    },
    {
      id: "go",
      label: "Go",
      highlight: "go",
      pkg: "github.com/stratabox/stratabox-sdk-go",
      installCmd: "go get github.com/stratabox/stratabox-sdk-go",
      repo: "https://github.com/stratabox/stratabox-sdk-go",
      en: {
        summary:
          "Zero external dependencies on Go 1.22+ stdlib, context.Context first, race-verified SandboxGroup & Fork(), RFC 6455 WebSocket PTY, PreviewURL, and direct-Edge streaming.",
      },
      zh: {
        summary:
          "基于 Go 1.22+ 标准库零第三方依赖，全面 context.Context 优先，经 -race 验证的 SandboxGroup 与 Fork 分叉、原生 WebSocket PTY、泛域名预览及边缘直传流。",
      },
    },
    {
      id: "ts",
      label: "TypeScript",
      highlight: "ts",
      pkg: "@stratabox/sdk",
      installCmd: "npm install @stratabox/sdk",
      repo: "https://github.com/stratabox/stratabox-sdk-js",
      en: {
        summary:
          "Zero runtime dependencies on Node.js 20+, dual ESM and CJS with strict .d.ts types, sandbox.fork(), AsyncIterable WebSocket PTY, previewUrl(), and await using cleanup.",
      },
      zh: {
        summary:
          "面向 Node.js 20+ 零运行时依赖，双 ESM/CJS 产物与完整 .d.ts 声明，原生支持 sandbox.fork、AsyncIterable WebSocket PTY、端口预览与 await using 自动回收。",
      },
    },
  ];

  const I18N = {
    en: {
      "nav.architecture": "Architecture",
      "nav.backends": "Backends",
      "nav.storage": "Storage",
      "nav.benchmarks": "Benchmarks",
      "nav.quickstart": "Quick start",
      "nav.github": "GitHub",

      "hero.title": "Elastic sandboxes built for agent scale",
      "hero.subtitle":
        "Stream 5 public hf:// EROFS suites (2,675 tasks, 98.10%–99.90% network saved; 50 SWE-bench Verified sandboxes in 9.7s), branch trajectories via sandbox.fork, attach over WebSocket PTY (stratabox ssh) & preview URLs, and scale to 40,000 live containers, 4,535 MicroVMs, and 56,104 FnCall QPS.",
      "hero.cta": "Get started",
      "hero.stageHint": "Select a stratum to inspect the runtime stack",

      "backends.title": "One runtime across four isolation boundaries",
      "backends.subtitle":
        "Route stateless functions, stateful containers, Firecracker microVMs, and full KVM machines with sandbox.fork, WebSocket PTY, preview URLs, and verl / Harbor RL integrations.",
      "backends.matrixTitle": "Backend comparison",

      "storage.title": "Load only the blocks each rollout touches",
      "storage.subtitle":
        "Rollouts read 4.2% to 13.3% of an image. Stream 256 KiB chunks over hf:// or s3:// HTTP Range across 5 public EROFS suites (2,675 tasks, 5.20 TiB -> 2.66 TiB, 98.10%–99.90% saved), and back MicroVm/FullVm CoW disks with pure-Rust OverlayBD + ublk.",
      "storage.pillarsTitle": "Three storage primitives",

      "benchmarks.title": "Pack dense sandboxes without noisy neighbors",
      "benchmarks.subtitle":
        "Verified across 10-Edge (10 × n2-standard-16) and 4-Edge GCP Spot clusters up to 192 vCPUs / 768 GiB RAM plus 5 public hf:// EROFS suites (2,675 tasks) with zero resource leaks.",
      "benchmarks.hostNote": CLUSTER_HOST_EN,

      "security.title": "Confine untrusted root workloads in depth",
      "security.subtitle":
        "Seven verified kernel and L7 runtime controls — including the L7 Time-Machine anti-contamination gateway — neutralize reward-hacking vectors during agentic RL runs.",

      "routing.title": "Zero-state routing encoded in every sandbox ID",
      "routing.subtitle":
        "ApiServer holds zero per-sandbox state. It routes REST, zero-copy streams, WebSocket PTY, and wildcard {port}-{id} preview URLs in O(1) while surviving restarts with zero disruption.",
      "routing.inputLabel": "Inspect sandbox identifier",

      "quickstart.title": "Start a local cluster in three commands",
      "quickstart.subtitle":
        "Install prebuilt binaries in one line, point directly at hf://datasets/stratabox/swebench-verified-erofs (or any of the 5 public EROFS suites), attach via stratabox ssh, fork trajectories, and drive workloads from Python, Rust, Go, TypeScript, verl, or Harbor.",
      "quickstart.sdksTitle": "Official SDKs",
      "quickstart.cratesTitle": "Workspace architecture & RL integrations",

      "footer.tagline":
        "High-density, composable elastic sandbox infrastructure in Rust with official Python, Rust, Go, and TypeScript SDKs plus verl & Harbor integrations.",
      "footer.docs": "Architecture docs",
      "footer.benchmarks": "Cluster benchmark report",
      "footer.paper": "DSec paper (arXiv:2609.22978)",
      "footer.license": "MIT OR Apache-2.0",
      "footer.citeTitle": "Cite the foundational paper",
      "footer.copyBibtex": "Copy BibTeX",
      "footer.copied": "Copied",
    },
    zh: {
      "nav.architecture": "系统架构",
      "nav.backends": "执行后端",
      "nav.storage": "分层存储",
      "nav.benchmarks": "性能基准",
      "nav.quickstart": "快速开始",
      "nav.github": "GitHub",

      "hero.title": "为智能体规模而生的弹性沙箱",
      "hero.subtitle":
        "零配置直连 5 套公开 hf:// EROFS 基准（2,675 任务，节省 98.10%–99.90% 带宽；50 个 SWE-bench Verified 沙箱 9.7 秒冷启），支持 sandbox.fork 平行分叉、WebSocket PTY（stratabox ssh）、端口预览与 L7 时间机器防污染网关，实测承载 40,000 容器、4,535 台微虚拟机与 56,104 QPS。",
      "hero.cta": "快速开始",
      "hero.stageHint": "点击任意层级查看运行时技术栈",

      "backends.title": "一套运行时驱动四层隔离边界",
      "backends.subtitle":
        "通过 Python、Rust、Go、TypeScript 官方 SDK 及 verl / Harbor 框架集成，统一调度无状态函数、有状态容器、Firecracker 微虚拟机与完整 KVM 虚拟机。",
      "backends.matrixTitle": "执行后端能力对比",

      "storage.title": "只加载每次推理真正触及的数据块",
      "storage.subtitle":
        "单次 Rollout 仅读取镜像 4.2%–13.3% 数据。原生支持 hf:// 与 s3:// HTTP Range 按 256 KiB 直拉 5 套公开 EROFS 基准（2,675 任务，5.20 TiB -> 2.66 TiB，省 98.10%–99.90% 带宽），并以纯 Rust OverlayBD + ublk 承载 MicroVm/FullVm 块盘。",
      "storage.pillarsTitle": "三大核心存储原语",

      "benchmarks.title": "高密度混部同时守住延迟确定性",
      "benchmarks.subtitle":
        "经 10 节点（10 × n2-standard-16）与 4 节点 GCP Spot 集群（192 vCPU / 768 GiB）及 5 套公开 hf:// EROFS 基准（2,675 任务）实测验证，覆盖四大后端且全程零资源泄漏。",
      "benchmarks.hostNote": CLUSTER_HOST_ZH,

      "security.title": "面向不可信 Root 负载的纵深隔离",
      "security.subtitle":
        "七层经红队实测验证的内核与 L7 运行时防线（含 L7 时间机器防数据污染网关），全面阻断大规模智能体强化学习中的奖励黑客与穿越作弊。",

      "routing.title": "将零状态路由直接编码进每个沙箱 ID",
      "routing.subtitle":
        "ApiServer 保持零单沙箱状态，以 O(1) 零堆分配转发 REST、零拷贝字节流、WebSocket PTY 与 {port}-{id} 泛域名端口预览，控制面与边缘热升级均不中断存活沙箱。",
      "routing.inputLabel": "输入或选择沙箱标识符",

      "quickstart.title": "三条命令启动完整本地沙箱集群",
      "quickstart.subtitle":
        "一行命令安装预编译二进制后，零配置直连 hf://datasets/stratabox/swebench-verified-erofs（及 5 套官方 EROFS 基准）或本地 OCI 层，支持 stratabox ssh 终端直连、sandbox.fork 分叉，并通过四语言 SDK、verl 或 Harbor 驱动训练评测。",
      "quickstart.sdksTitle": "官方多语言 SDK",
      "quickstart.cratesTitle": "工作区架构与 RL 生态集成",

      "footer.tagline":
        "基于 Rust 构建的高密度可组合弹性沙箱基础设施，提供 Python、Rust、Go、TypeScript 官方 SDK 与 verl / Harbor 原生集成。",
      "footer.docs": "架构文档",
      "footer.benchmarks": "多节点集群压测报告",
      "footer.paper": "DSec 论文 (arXiv:2609.22978)",
      "footer.license": "MIT / Apache-2.0 双许可",
      "footer.citeTitle": "引用参考架构",
      "footer.copyBibtex": "复制 BibTeX",
      "footer.copied": "已复制",
    },
  };

  const UI = {
    en: {
      copy: "Copy",
      copied: "Copied",
      flowLabel: "Request flow",
      boundary: "Isolation boundary",
      storage: "Rootfs and storage",
      control: "Control channel",
      latency: "Startup latency",
      reclaim: "Memory reclamation",
      workloads: "Target workloads",
      threat: "Observed attack vector",
      defense: "StrataBox defense",
      kernelRef: "Kernel primitive",
      chunksTransferred: "Chunks transferred",
      statRemoteIo: "Metadata stat() remote I/O",
      writeAmp: "Local write amplification",
      verifiedDensity: "Verified 10-Edge density",
      chunksFetched: "Fetched on demand",
      chunksCached: "Node L2 cache hit",
      chunksWasted: "Unpacked but unread",
      chunksUntouched: "Skipped remote blocks",
      workingSet: "Working set: 5 of 64 chunks (7.8%)",
      prefix: "Prefix",
      edgeNode: "Home edge node",
      backendCode: "Backend code",
      uid: "Sandbox UID",
      directRoute: "O(1) direct proxy target",
      invalidId: "Expected format: stratabox-<edge_id>-<fn|ctr|uvm|vm>-<uid> (hyphen-free UID).",
      parseOk: "Zero-allocation O(1) match",
      diagramHost: "Host control",
      diagramChannel: "Channel",
      diagramGuest: "Isolated guest",
      diagramStorage: "Storage stack",
    },
    zh: {
      copy: "复制",
      copied: "已复制",
      flowLabel: "请求流路径",
      boundary: "隔离边界",
      storage: "根文件系统与存储",
      control: "控制通道",
      latency: "典型启动延迟",
      reclaim: "内存回收机制",
      workloads: "适用工作负载",
      threat: "实测攻击向量",
      defense: "StrataBox 防御机制",
      kernelRef: "内核原语",
      chunksTransferred: "传输数据块",
      statRemoteIo: "元数据 stat() 远端 I/O",
      writeAmp: "本地写入放大",
      verifiedDensity: "10 节点实测密度",
      chunksFetched: "按需拉取块",
      chunksCached: "节点 L2 缓存命中",
      chunksWasted: "无效解压未读块",
      chunksUntouched: "跳过未拉取远端块",
      workingSet: "稀疏工作集：64 块中的 5 块（7.8%）",
      prefix: "协议前缀",
      edgeNode: "归属计算节点",
      backendCode: "后端编码",
      uid: "沙箱唯一标识",
      directRoute: "O(1) 直连代理目标",
      invalidId: "格式要求：stratabox-<edge_id>-<fn|ctr|uvm|vm>-<uid>（UID 不含连字符）。",
      parseOk: "O(1) 零堆分配解析成功",
      diagramHost: "宿主机控制",
      diagramChannel: "控制通道",
      diagramGuest: "隔离执行域",
      diagramStorage: "存储分层",
    },
  };

  const STRATABOX_LAYERS = {
    top: {
      accent: COLORS.top,
      en: {
        tab: "Execution and control",
        title: "Multi-language SDKs, RL adapters, and stateless control",
        summary:
          "Official Python, Rust, Go, and TypeScript SDKs plus verl and Harbor adapters drive batch rollouts with sandbox.fork, WebSocket PTY (stratabox ssh), and wildcard preview URLs through a zero-state O(1) ApiServer and Power-of-k PlacementEngine.",
        flowStep: "SDK / verl / Harbor -> IAM -> ApiServer (O(1) + WS/Preview) -> Edge",
        specs: [
          { label: "Warm FnCall & scale", value: "56,104 QPS (< 5 ms hit) · 40,000 live containers" },
          { label: "Interactive & branching", value: "sandbox.fork + WebSocket PTY (stratabox ssh) + Preview URLs" },
          { label: "Observability & SDKs", value: "Prometheus /metrics (UFFD & ublk/OverlayBD) · 4 SDKs · verl / Harbor" },
        ],
      },
      zh: {
        tab: "执行与控制面",
        title: "多语言官方 SDK、RL 生态集成与零状态控制面",
        summary:
          "官方 Python、Rust、Go、TypeScript SDK 及 verl / Harbor 框架集成原生支持 sandbox.fork 分叉、WebSocket PTY（stratabox ssh）与泛域名端口预览，经零状态 O(1) ApiServer 与 Power-of-k 调度器实测承载 56,104 QPS 与 40,000 实时容器。",
        flowStep: "官方 SDK / verl / Harbor -> IAM -> ApiServer (O(1) + WS/预览) -> Edge",
        specs: [
          { label: "FnCall 峰值与规模", value: "56,104 QPS（< 5 ms 热命中）· 40,000 实时容器" },
          { label: "交互调试与轨迹分叉", value: "sandbox.fork 平行分叉 + WebSocket PTY + 泛域名预览" },
          { label: "可观测性与生态 SDK", value: "Prometheus /metrics（UFFD 与 ublk/OverlayBD）· 四语言 SDK · verl / Harbor" },
        ],
      },
    },
    mid: {
      accent: COLORS.mid,
      en: {
        tab: "Composable storage",
        title: "Zero-config hf:// EROFS paging and native OverlayBD + ublk",
        summary:
          "Stream touched 256 KiB EROFS chunks from hf:// or s3:// across 5 public suites (2,675 tasks, 3,878 layers, 98.10%–99.90% saved), and back MicroVm and FullVm disks with pure-Rust OverlayBD (ZFile + LSM-Tree + WAL) over Linux ublk (io_uring / LoopFuse).",
        flowStep: "hf:// / s3:// HTTP Range -> fuse.stratabox (EROFS) & OverlayBD + ublk",
        specs: [
          { label: "5-suite hf:// cold boot", value: "98.10%–99.90% net saved (Verified: 558.5 MiB / 151.5 GiB, 9.7s LAN)" },
          { label: "5-suite EROFS corpus", value: "2,675 tasks · 3,878 layers: 5.20 TiB -> 2.66 TiB (LCB 144.95x)" },
          { label: "VM block & container density", value: "OverlayBD + ublk (io_uring/LoopFuse) · 40k containers (~13 MiB)" },
        ],
      },
      zh: {
        tab: "可组合存储",
        title: "零配置 hf:// EROFS 分页与原生 OverlayBD + ublk 块引擎",
        summary:
          "零配置直连 hf:// 或 s3:// 按 256 KiB 分页拉取 5 套公开 EROFS 基准（2,675 任务、3,878 层，省 98.10%–99.90% 带宽），并为 MicroVm 与 FullVm 提供纯 Rust OverlayBD（ZFile + LSM-Tree + WAL）及 Linux ublk（io_uring / LoopFuse）块存储。",
        flowStep: "hf:// / s3:// HTTP Range -> fuse.stratabox (EROFS) 与 OverlayBD + ublk",
        specs: [
          { label: "5 套基准 hf:// 冷启", value: "省 98.10%–99.90% 带宽（Verified: 558.5 MiB / 151.5 GiB，局域网 9.7 秒）" },
          { label: "5 套 EROFS 总集去重", value: "2,675 任务 · 3,878 层：5.20 TiB -> 2.66 TiB（LCB 144.95x）" },
          { label: "VM 块存储与容器密度", value: "OverlayBD + ublk (io_uring/LoopFuse) · 40k 容器 (~13 MiB)" },
        ],
      },
    },
    bot: {
      accent: COLORS.bot,
      en: {
        tab: "Kernel, KVM & L7 isolation",
        title: "L7 Time-Machine gateway, slim MicroVMs, and global eBPF",
        summary:
          "Combine an L7 Time-Machine anti-contamination gateway (knowledge_cutoff & blocked_repos), O(1) global HASH_OF_MAPS cgroup eBPF firewalls, 15.75 MiB slim Firecracker MicroVMs, QEMU KVM, AppArmor/Landlock v8, and zero-downtime Edge hot-upgrades.",
        flowStep: "L7 Time-Machine + Global eBPF -> KVM / Namespaces -> PR_SCHED_CORE",
        specs: [
          { label: "Physical RAM density", value: "~13 MiB/container (40k) · ~19 MiB/cloned MicroVM (4.5k)" },
          { label: "Slim MicroVM & clone", value: "15.75 MiB 7.0.0-stratabox-microvm · 189.5/s (567 ms p50)" },
          { label: "Anti-cheat & confinement", value: "L7 Time-Machine + Global eBPF + AppArmor/Landlock v8" },
        ],
      },
      zh: {
        tab: "内核、KVM 与 L7 隔离",
        title: "L7 时间机器防污染网关、精简微虚拟机与全局 eBPF",
        summary:
          "融合 L7 时间机器防数据污染网关（knowledge_cutoff 时间截断与 blocked_repos 仓库封禁）、O(1) 全局 HASH_OF_MAPS cgroup eBPF 防火墙、15.75 MiB 定制 Firecracker 微虚拟机、QEMU KVM、AppArmor/Landlock v8 及边缘热升级。",
        flowStep: "L7 时间机器 + 全局 eBPF -> KVM / Namespaces -> PR_SCHED_CORE",
        specs: [
          { label: "实测物理内存密度", value: "~13 MiB/容器 (40k) · ~19 MiB/克隆微虚拟机 (4.5k)" },
          { label: "精简内核与快照克隆", value: "15.75 MiB 7.0.0-stratabox-microvm · 189.5/s (567 ms p50)" },
          { label: "防穿越作弊与内核围栏", value: "L7 时间机器 + 全局 eBPF + AppArmor/Landlock v8" },
        ],
      },
    },
  };

  Object.assign(parts, {
    colors: COLORS,
    clusterHostEn: CLUSTER_HOST_EN,
    clusterHostZh: CLUSTER_HOST_ZH,
    sdkLanguages: SDK_LANGUAGES,
    i18n: I18N,
    ui: UI,
    strataboxLayers: STRATABOX_LAYERS,
  });
})();

/* Kernel security layers, routing presets, quickstart workflows, crates, and BibTeX. */
(function () {
  "use strict";

  const parts = (window.STRATABOX_DATA_PARTS = window.STRATABOX_DATA_PARTS || {});

  const SECURITY_LAYERS = [
    {
      id: "ebpf",
      en: {
        name: "Global HASH_OF_MAPS cgroup v2 eBPF & Netlink firewall",
        threat:
          "Agents port-scan internal package mirrors, abuse IPv4-mapped IPv6 addresses, or fetch remote solutions once evaluation begins.",
        defense:
          "Loads a single node-wide pair of cgroup v2 connect4/connect6 and udp4/udp6 eBPF programs backed by BPF_MAP_TYPE_HASH_OF_MAPS + per-sandbox LPM_TRIE maps (zero per-container ip/nft/BPF_PROG_LOAD subprocesses), updating egress rules in microseconds.",
        kernelRef: "bpf_get_current_cgroup_id() + BPF_MAP_TYPE_HASH_OF_MAPS + AF_NETLINK",
      },
      zh: {
        name: "全局 HASH_OF_MAPS cgroup v2 eBPF 与纯 Rust Netlink 防火墙",
        threat:
          "智能体扫描内网服务、利用 ::ffff:a.b.c.d 映射地址绕过规则，或在进入评测阶段后外连拉取答案。",
        defense:
          "每台计算节点仅加载 1 对全局 cgroup v2 connect4/connect6 与 udp4/udp6 eBPF 程序，基于 BPF_MAP_TYPE_HASH_OF_MAPS 检索单沙箱 LPM_TRIE 白名单（创建沙箱零 ip/nft 子进程与零 BPF_PROG_LOAD），微秒级热切换外网策略。",
        kernelRef: "bpf_get_current_cgroup_id() + BPF_MAP_TYPE_HASH_OF_MAPS + AF_NETLINK",
      },
    },
    {
      id: "timemachine",
      en: {
        name: "L7 Time-Machine anti-contamination gateway",
        threat:
          "Agents install post-benchmark PyPI/npm packages or clone upstream GitHub repositories containing future commits and ground-truth patches.",
        defense:
          "Per-sandbox capability tokens route package and Git traffic through Edge's L7 Time-Machine proxy, filtering PEP 691/503 PyPI and npm metadata past knowledge_cutoff while blocking forbidden Git repos across HTTP, CONNECT, and TLS SNI.",
        kernelRef: "knowledge_cutoff (PEP 691/503 & npm) + blocked_repos (HTTP / CONNECT / SNI)",
      },
      zh: {
        name: "L7 时间机器（Time-Machine）防数据污染网关",
        threat:
          "模型在评测时安装题目发布日期之后的新版 PyPI/npm 包，或直接克隆包含未来修复提交的目标 Git 仓库导致评测穿越污染。",
        defense:
          "基于每沙箱独立能力令牌（fork 子沙箱自动隔离）接管包管理与 Git 流量，按 knowledge_cutoff 实时裁剪 PEP 691/503 PyPI 与 npm 未来版本，并在 HTTP、CONNECT 与 TLS SNI 层精准阻断 blocked_repos。",
        kernelRef: "knowledge_cutoff (PEP 691/503 & npm) + blocked_repos (HTTP / CONNECT / SNI)",
      },
    },
    {
      id: "mac",
      en: {
        name: "AppArmor and Landlock ABI v8 confinement",
        threat:
          "Untrusted root agents overwrite /bin/bash or tamper with internal runtime binaries to hijack subsequent grading commands.",
        defense:
          "Enforces the stratabox-sandbox AppArmor profile plus Landlock ABI v8 filesystem, abstract socket, and signal scoping, while keeping /.stratabox/bin/stratabox-agent on a protected read-only mount.",
        kernelRef: "AppArmor (stratabox-sandbox) + Landlock ABI v8 + read-only mount",
      },
      zh: {
        name: "AppArmor 与 Landlock ABI v8 强制访问控制",
        threat:
          "沙箱内拥有 root 权限的模型篡改 /bin/bash 或运行时二进制，试图劫持后续评测判题脚本。",
        defense:
          "叠加 stratabox-sandbox AppArmor 配置集与 Landlock ABI v8（最小化文件系统、抽象域 Unix Socket 与信号作用域权限），并将 /.stratabox/bin/stratabox-agent 锁定在受保护只读挂载点。",
        kernelRef: "AppArmor (stratabox-sandbox) + Landlock ABI v8 + 只读保护挂载",
      },
    },
    {
      id: "seccomp",
      en: {
        name: "Seccomp-BPF ioctl and escape syscall filter",
        threat:
          "Agents invoke destructive filesystem ioctls like XFS_IOC_SWAPEXT (0x586d), raw mknod, or mount/bpf syscalls to bypass ACLs or corrupt host metadata.",
        defense:
          "Applies a strict Seccomp-BPF filter returning EPERM on XFS_IOC_SWAPEXT, mount, umount2, pivot_root, unshare, bpf, kexec_load, and pidfd_getfd while dropping CAP_SYS_ADMIN and CAP_MKNOD.",
        kernelRef: "Seccomp-BPF (0x586d, mount, bpf, pidfd_getfd) + cap drop",
      },
      zh: {
        name: "Seccomp-BPF 破坏性 ioctl 与逃逸调用拦截",
        threat:
          "智能体调用 XFS_IOC_SWAPEXT（0x586d）、原始设备节点创建或 mount/bpf 等高危系统调用绕过权限控制或破坏文件系统。",
        defense:
          "加载精确 Seccomp-BPF 策略，对 XFS_IOC_SWAPEXT、mount、umount2、pivot_root、unshare、bpf、kexec_load 与 pidfd_getfd 统一返回 EPERM，并剥离 CAP_SYS_ADMIN 与 CAP_MKNOD。",
        kernelRef: "Seccomp-BPF (0x586d, mount, bpf, pidfd_getfd) + 权能剥离",
      },
    },
    {
      id: "uds",
      en: {
        name: "Pre-pivot_root hidden control sockets and FD isolation",
        threat:
          "Root processes scan the filesystem or /proc/net/unix to locate aether or chronus sockets, read internal logs, and forge control RPCs.",
        defense:
          "Binds aether's listening socket on the host filesystem before pivot_root (inherited via --listen-fd 3) and uses FD_CLOEXEC anonymous socketpairs between aether and chronus so zero control paths exist inside the sandbox.",
        kernelRef: "pivot_root + inherited --listen-fd 3 + FD_CLOEXEC socketpair",
      },
      zh: {
        name: "pivot_root 前置隐藏控制套接字与 FD 隔离",
        threat:
          "沙箱内 root 进程扫描文件系统与 /proc/net/unix，探测 aether/chronus 套接字与日志以伪造控制 RPC。",
        defense:
          "在 pivot_root 之前于宿主机侧预绑定控制套接字并通过 --listen-fd 3 继承传递，aether 与 chronus 间采用带 FD_CLOEXEC 的匿名 socketpair，沙箱视野内零控制路径与日志暴露。",
        kernelRef: "pivot_root + 继承 --listen-fd 3 + FD_CLOEXEC socketpair",
      },
    },
    {
      id: "proc",
      en: {
        name: "Masked /proc, bounded stdout, and fork-bomb containment",
        threat:
          "Recursive grep / reads /proc/kpagecgroup or /proc/kcore triggering host kernel bugs, while yes floods or fork bombs exhaust node storage and PIDs.",
        defense:
          "Masks /proc/kpagecgroup, /proc/kcore, /proc/kallsyms, /proc/sysrq-trigger, and /sys/firmware; caps chronus stdout capture with truncated=true; enforces cgroup v2 pids.max and atomic cgroup.kill=1 teardown.",
        kernelRef: "Masked /proc & /sys + cgroup v2 pids.max / cgroup.kill",
      },
      zh: {
        name: "/proc 高危遮蔽、输出截断与 Fork 炸弹围栏",
        threat:
          "递归 grep / 遍历 /proc/kpagecgroup 或 /proc/kcore 诱发内核异常，或执行 yes 刷屏与 Fork 炸弹打满宿主机磁盘与进程表。",
        defense:
          "遮蔽 /proc/kpagecgroup、/proc/kcore、/proc/kallsyms、/proc/sysrq-trigger 与 /sys/firmware；chronus 强制输出上限并标记 truncated=true；通过 cgroup v2 pids.max 限流与 cgroup.kill=1 原子清剿。",
        kernelRef: "/proc 与 /sys 遮蔽 + cgroup v2 pids.max / cgroup.kill",
      },
    },
    {
      id: "packdiff",
      en: {
        name: "Scrubbed pack_diff environment snapshotting",
        threat:
          "Agent-built environments leak reference patches, shell history, or build-time credentials in residual upperdir files during subsequent evaluations.",
        defense:
          "pack_diff stages the writable upperdir, strips caller-specified scrub_paths and builder-UID residual artifacts, and seals the cleaned diff into a verifiable read-only EROFS layer.",
        kernelRef: "mkfs.erofs --ovlfs-strip=0 + scrub_paths / builder UID filter",
      },
      zh: {
        name: "防泄密脱敏 pack_diff 环境快照固化",
        threat:
          "环境构建阶段残留的标准补丁、Shell 历史或临时密钥留在可写层中，在后续评测 Rollout 时被模型读取作弊。",
        defense:
          "pack_diff 在打包沙箱可写层前强制清洗调用方指定的 scrub_paths 与构建期 UID 残留文件，随后封装为不可变只读 EROFS 工作区层供集群复用。",
        kernelRef: "mkfs.erofs --ovlfs-strip=0 + scrub_paths / 构建期 UID 清洗",
      },
    },
  ];

  const ROUTING_PRESETS = [
    {
      id: "stratabox-edge01-fn-7a91c0",
      backend: "fncall",
      en: "Warm FnCall worker on edge01",
      zh: "edge01 节点上的 FnCall 预热工作槽",
    },
    {
      id: "stratabox-edge02-ctr-9f4a21",
      backend: "container",
      en: "Stateful SWE Container on edge02",
      zh: "edge02 节点上的有状态 SWE 容器",
    },
    {
      id: "stratabox-edge03-uvm-4d8e12",
      backend: "microvm",
      en: "Firecracker MicroVm on edge03",
      zh: "edge03 节点上的 Firecracker 微虚拟机",
    },
    {
      id: "stratabox-edge04-vm-2c6b08",
      backend: "fullvm",
      en: "QEMU/KVM FullVm on edge04",
      zh: "edge04 节点上的 QEMU/KVM 完整虚拟机",
    },
  ];

  const QUICKSTART = {
    install: {
      lang: "bash",
      sdkVariants: {
        python: {
          lang: "bash",
          filename: "install_python.sh",
          code: `# 1. Install prebuilt stratabox, stratabox-daemon, and static musl stratabox-agent (Linux x86_64 / aarch64)
curl -fsSL https://stratabox.github.io/install.sh | sh
stratabox doctor
# Optional: build from source instead (includes static musl agent)
# make build

# 2. Install the official Python SDK (requires Python 3.11+)
pip install stratabox
# Or install directly from GitHub:
# pip install "git+https://github.com/stratabox/stratabox-sdk-python.git"`,
        },
        rust: {
          lang: "bash",
          filename: "install_rust.sh",
          code: `# 1. Install prebuilt stratabox, stratabox-daemon, and static musl stratabox-agent (Linux x86_64 / aarch64)
curl -fsSL https://stratabox.github.io/install.sh | sh
stratabox doctor
# Optional: build from source instead (includes static musl agent)
# make build

# 2. Add the official async Rust SDK to your Cargo project
cargo add stratabox-sdk tokio --features tokio/rt-multi-thread,tokio/macros`,
        },
        go: {
          lang: "bash",
          filename: "install_go.sh",
          code: `# 1. Install prebuilt stratabox, stratabox-daemon, and static musl stratabox-agent (Linux x86_64 / aarch64)
curl -fsSL https://stratabox.github.io/install.sh | sh
stratabox doctor
# Optional: build from source instead (includes static musl agent)
# make build

# 2. Install the zero-dependency Go SDK (Go 1.22+)
go get github.com/stratabox/stratabox-sdk-go`,
        },
        ts: {
          lang: "bash",
          filename: "install_ts.sh",
          code: `# 1. Install prebuilt stratabox, stratabox-daemon, and static musl stratabox-agent (Linux x86_64 / aarch64)
curl -fsSL https://stratabox.github.io/install.sh | sh
stratabox doctor
# Optional: build from source instead (includes static musl agent)
# make build

# 2. Install the zero-dependency TypeScript / JS SDK (Node.js 20+)
npm install @stratabox/sdk`,
        },
      },
      en: {
        tab: "1. Install CLI & SDK",
        summary:
          "Install prebuilt stratabox, stratabox-daemon, and static musl stratabox-agent binaries for x86_64/aarch64 Linux in one line (or build from source with Cargo), then add your preferred SDK.",
      },
      zh: {
        tab: "1. 安装 CLI 与 SDK",
        summary:
          "一行命令安装 x86_64 / aarch64 Linux 预编译 stratabox、stratabox-daemon 与全静态 musl stratabox-agent（亦可选 Cargo 源码编译），再安装对应语言官方 SDK。",
      },
    },
    cluster: {
      lang: "bash",
      code: `# Zero-config hf:// cluster: stream any of 5 public EROFS suites (2,675 tasks) over HTTP Range
export STRATABOX_REMOTE_URI="hf://datasets/stratabox/swebench-verified-erofs"
stratabox cluster --listen 127.0.0.1:18080 --edges 1
python3 examples/swebench_50_boot_demo.py

# Attach an interactive full-duplex PTY terminal (with live SIGWINCH resize) to any sandbox
stratabox ssh stratabox-edge-01-ctr-9f4a21`,
      en: {
        tab: "2. Zero-config hf:// & SSH",
        summary:
          "Point directly at any of the 5 public Hugging Face EROFS datasets (SWE-bench Verified/Multilingual/Pro, LiveCodeBench, Terminal-Bench) without Docker, and attach live terminals via stratabox ssh.",
      },
      zh: {
        tab: "2. 零配置 hf:// 与 SSH",
        summary:
          "一行环境变量直连 5 套 Hugging Face 公开 EROFS 基准（覆盖 2,675 个任务，免 Docker），并通过 stratabox ssh 打开全双工交互式终端。",
      },
    },
    oci: {
      lang: "bash",
      code: `# Publish any Docker/OCI image or directory in HF-friendly 5-file contiguous Range layout
stratabox layer publish-dir \\
  --source docker:ubuntu:22.04 \\
  --layer-id swebench/base:ubuntu22 \\
  --kind base \\
  --out-remote-dir ./hf_export
hf upload-large-folder my-org/my-erofs-dataset ./hf_export --repo-type=dataset

# Or import a local OCI image into 256 KiB multi-device meta.erofs + data.blob layers
stratabox layer import-oci \\
  --source docker:python:3.12-slim \\
  --output-dir /var/tmp/stratabox-layers/python312 \\
  --layer-id base/python:3.12-slim \\
  --multi-device`,
      en: {
        tab: "3. Publish hf:// & OCI layers",
        summary:
          "Export 5-file contiguous EROFS layers ready for Hugging Face / S3 HTTP Range streaming, or convert local Docker/OCI images.",
      },
      zh: {
        tab: "3. 发布 hf:// 与 OCI 分层",
        summary:
          "导出零碎片的 5 文件连续布局直传 Hugging Face / S3 对象存储，或将本地 Docker/OCI 镜像转为多设备 256 KiB 分块层。",
      },
    },
    sdk: {
      sdkVariants: {
        python: {
          lang: "python",
          filename: "quickstart.py",
          code: `import asyncio
from stratabox import QoSClass, StrataBoxClient, StrataBoxContainerRunArgs, StrataBoxFnCallArgs

async def main() -> None:
    async with StrataBoxClient() as client:
        fn = await client.run_fncall(
            StrataBoxFnCallArgs(language="python", code="print(6 * 7)", use_warm_python=True)
        )
        print(f"FnCall stdout={fn.stdout.strip()} warm_hit={fn.warm_hit}")

        ctr_args = StrataBoxContainerRunArgs(
            base_layer="base:default",
            memory_limit_mb=1024,
            cpu_cores_limit=2,
            qos_class=QoSClass.LS,
            network_rules={"pypi": True, "npm": False},
        )
        async with client.run_container_group(ctr_args, count=8, concurrency=8) as group:
            await group.pause_all()
            await group.resume_all()

asyncio.run(main())`,
        },
        rust: {
          lang: "rust",
          filename: "src/main.rs",
          code: `use stratabox_sdk::{
    ContainerRunArgs, FnCallArgs, GroupRunOptions, QoSClass, StrataBoxClient,
};

#[tokio::main]
async fn main() -> stratabox_sdk::Result<()> {
    let client = StrataBoxClient::from_env()?;

    let fn_res = client
        .run_fncall(FnCallArgs::python("print(6 * 7)").with_warm_python(true))
        .await?;
    println!("FnCall stdout={} warm_hit={}", fn_res.stdout.trim(), fn_res.warm_hit);

    let ctr_args = ContainerRunArgs::new()
        .with_base_layer("base:default")
        .with_memory_limit_mb(1024)
        .with_cpu_cores_limit(2)
        .with_qos_class(QoSClass::LS)
        .with_network_rule("pypi", true)
        .with_network_rule("npm", false);

    let group = client
        .run_container_group((ctr_args, 8), GroupRunOptions::new().with_concurrency(8))
        .await?;
    group.pause_all(8).await?;
    group.resume_all(8).await?;
    group.stop_all(8).await?;
    Ok(())
}`,
        },
        go: {
          lang: "go",
          filename: "main.go",
          code: `package main

import (
    "context"
    "fmt"
    "log"
    "strings"

    stratabox "github.com/stratabox/stratabox-sdk-go"
)

func main() {
    ctx := context.Background()
    client := stratabox.NewDefaultClient()

    fnRes, err := client.RunFnCall(ctx, &stratabox.FnCallArgs{
        Language: "python", Code: "print(6 * 7)", UseWarmPython: true,
    })
    if err != nil {
        log.Fatal(err)
    }
    fmt.Printf("FnCall stdout=%s warm_hit=%v\\n", strings.TrimSpace(fnRes.Stdout), fnRes.WarmHit)

    ctrArgs := &stratabox.ContainerRunArgs{
        BaseLayer:     "base:default",
        MemoryLimitMB: 1024,
        CPUCoresLimit: 2,
        QoSClass:      stratabox.QoSLS,
        NetworkRules:  map[string]bool{"pypi": true, "npm": false},
    }
    group, err := client.RunContainerGroup(ctx, ctrArgs, 8, stratabox.WithConcurrency(8))
    if err != nil {
        log.Fatal(err)
    }
    defer group.Close()

    _, _ = group.PauseAll(ctx)
    _, _ = group.ResumeAll(ctx)
}`,
        },
        ts: {
          lang: "ts",
          filename: "quickstart.ts",
          code: `import { QoSClass, StrataBoxClient } from "@stratabox/sdk";

await using client = new StrataBoxClient();

const fn = await client.runFnCall({
  language: "python",
  code: "print(6 * 7)",
  useWarmPython: true,
});
console.log(\`FnCall stdout=\${fn.stdout.trim()} warm_hit=\${fn.warmHit}\`);

await using group = await client.runContainerGroup(
  {
    baseLayer: "base:default",
    memoryLimitMb: 1024,
    cpuCoresLimit: 2,
    qosClass: QoSClass.LS,
    networkRules: { pypi: true, npm: false },
  },
  8,
  { concurrency: 8, cleanupOnError: true },
);
await group.pauseAll({ concurrency: 8 });
await group.resumeAll({ concurrency: 8 });`,
        },
      },
      en: {
        tab: "4. Run SDK",
        summary:
          "Invoke warm FnCall workers, provision core-scheduled containers, and coordinate batch RL rollout groups with automatic rollback.",
      },
      zh: {
        tab: "4. 运行 SDK",
        summary:
          "调用预热 FnCall 通道、启动核调度容器，并使用 SandboxGroup 并发编排强化学习批量沙箱组。",
      },
    },
  };

  const CRATES = [
    {
      name: "stratabox-proto",
      path: "crates/stratabox-proto",
      en: {
        summary:
          "Shared wire DTOs, zero-alloc SandboxId codec, 8-byte binary trailer RPC framing, crypto/SigV4/WS primitives, UFFD/block telemetry contracts, and Prometheus builders.",
      },
      zh: {
        summary:
          "共享线缆 DTO、零分配 SandboxId 编解码器、8 字节二进制尾帧 RPC、加密/SigV4/WebSocket 原语、UFFD 与块存储遥测契约及 Prometheus 构建器。",
      },
    },
    {
      name: "stratabox-agent",
      path: "crates/stratabox-agent",
      en: {
        summary:
          "Static musl in-sandbox daemon housing the aether UDS/AF_VSOCK multiplexer, chronus stateful session workers, WebSocket PTY master, TcpTunnel, and POSIX sh fallback.",
      },
      zh: {
        summary:
          "全静态 musl 沙箱内代理，集成 aether 多路复用器、chronus 每会话有状态工作进程、WebSocket PTY 终端、TcpTunnel 端口桥接及 POSIX sh 兜底。",
      },
    },
    {
      name: "stratabox-storage",
      path: "crates/stratabox-storage",
      en: {
        summary:
          "Loop-free EROFS/OverlayFS, pure-Rust OverlayBD (ZFile + LSM-Tree + WAL ActiveRwLayer) + ublk (io_uring/LoopFuse) VM CoW disks, hf:///s3:// 256 KiB pager + L2 evictor, and scrubbed pack_diff.",
      },
      zh: {
        summary:
          "无 Loop 原生 EROFS/OverlayFS、纯 Rust OverlayBD（ZFile + LSM-Tree + WAL ActiveRwLayer）+ ublk（io_uring/LoopFuse）VM 块盘、hf:///s3:// 256 KiB 分页与 L2 驱逐及脱敏 pack_diff。",
      },
    },
    {
      name: "stratabox-sandbox",
      path: "crates/stratabox-sandbox",
      en: {
        summary:
          "Four backends on x86_64 & aarch64, OverlayBdSandboxSidecar dirty-range VM snapshots, node UFFD telemetry aggregation, global HASH_OF_MAPS eBPF + Netlink, GPU/MIG, and PR_SCHED_CORE.",
      },
      zh: {
        summary:
          "双架构（x86_64/aarch64）四大后端、OverlayBdSandboxSidecar 脏区间 VM 快照、节点级 UFFD 缺页遥测聚合、全局 HASH_OF_MAPS eBPF + Netlink、GPU/MIG 与核调度。",
      },
    },
    {
      name: "stratabox-edge",
      path: "crates/stratabox-edge",
      en: {
        summary:
          "Node daemon with RAII admission, native Prometheus /metrics (lifecycle, L2 cache, ublk/OverlayBD block I/O & UFFD), state.json hot-upgrade, frozen openat2 FS, WS PTY, fork, and L7 Time-Machine.",
      },
      zh: {
        summary:
          "节点守护进程：RAII 准入、原生 Prometheus /metrics（生命周期、L2 缓存、ublk/OverlayBD 块存储与 UFFD 遥测）、state.json 热升级、冻结态 openat2、WS PTY、fork 与 L7 时间机器。",
      },
    },
    {
      name: "stratabox-control",
      path: "crates/stratabox-control",
      en: {
        summary:
          "Stateless O(1) ApiServer with SQLite WAL IAM, zero-copy stream passthrough, wildcard {port}-{id} HTTP/WS preview proxy, and Power-of-k snapshot placement.",
      },
      zh: {
        summary:
          "无状态 O(1) ApiServer：内置 SQLite WAL 持久化 IAM、零拷贝字节流透传、{port}-{id} 泛域名 HTTP/WS 预览代理与跨节点快照亲和调度。",
      },
    },
    {
      name: "stratabox-daemon",
      path: "crates/stratabox-daemon",
      en: {
        summary:
          "Unified stratabox CLI (cluster, ssh, fork, snapshot, layer publish-dir/import-oci, bench, doctor with ublk/jailer checks) and cluster preflight diagnostics.",
      },
      zh: {
        summary:
          "统一 stratabox CLI（cluster、ssh 终端、fork、snapshot、layer publish-dir/import-oci、bench 及含 ublk/jailer 检查的 doctor 宿主自检套件）。",
      },
    },
    {
      name: "stratabox-verl",
      path: "integrations/verl",
      en: {
        summary:
          "Official ByteDance verl, Ray, OpenRLHF, and slime multi-turn RL adapter with OpenAI tool schemas, trajectory branching (sandbox.fork), and L7 cutoff enforcement.",
      },
      zh: {
        summary:
          "官方 ByteDance verl、Ray、OpenRLHF 与 slime 多轮强化学习适配器，原生集成 OpenAI 工具 Schema、轨迹平行分叉（sandbox.fork）与 L7 防污染策略。",
      },
    },
    {
      name: "stratabox-harbor",
      path: "integrations/harbor",
      en: {
        summary:
          "Zero-fork Harbor framework integration supporting all four backends, custom OCI EROFS builds, fractional CPUs, and live firewall lockdown.",
      },
      zh: {
        summary:
          "零魔改 Harbor 评测框架插件，完整支持四大执行后端、自定义 OCI EROFS 构建、小数核配额与动态防火墙锁定。",
      },
    },
  ];

  const BIBTEX = `@techreport{huang2026dsec,
  title       = {DeepSeek Elastic Compute (DSec): A Sandbox Infrastructure for Effective Agentic Training at Scale},
  author      = {Huang, Jialiang and Tang, Hongxuan and Chen, Jingchang and Liu, Yuxuan and Chen, Yixiao and Cheng, Yuan and Tao, Yi and Zhou, Jingli and Chen, Yupeng and Chen, Haoyu and others},
  institution = {DeepSeek-AI and Tsinghua University},
  year        = {2026},
  number      = {arXiv:2609.22978},
  url         = {https://arxiv.org/abs/2609.22978}
}`;

  Object.assign(parts, {
    securityLayers: SECURITY_LAYERS,
    routingPresets: ROUTING_PRESETS,
    quickstart: QUICKSTART,
    crates: CRATES,
    bibtex: BIBTEX,
  });
})();

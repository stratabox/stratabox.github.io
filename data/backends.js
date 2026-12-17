/* Execution backend specifications, SDK code snippets, and comparison matrix. */
(function () {
  "use strict";

  const parts = (window.STRATABOX_DATA_PARTS = window.STRATABOX_DATA_PARTS || {});
  const COLORS = parts.colors || {
    top: "#FF9F1D",
    mid: "#4090A5",
    bot: "#2E427C",
    wordmark: "#3A3E43",
  };

  const BACKENDS = {
    fncall: {
      id: "fncall",
      accent: COLORS.top,
      snippets: {
        python: {
          filename: "fncall_warm_pool.py",
          lang: "python",
          code: `from stratabox import StrataBoxClient, StrataBoxFnCallArgs

async with StrataBoxClient() as client:
    # Sub-5 ms warm Python pool (or GPU/MIG lease)
    fn = await client.run_fncall(
        StrataBoxFnCallArgs(
            language="python",
            code="print(6 * 7)",
            use_warm_python=True,
            gpu_mode="none",
        )
    )
    print(fn.stdout.strip(), f"warm={fn.warm_hit}")`,
        },
        rust: {
          filename: "fncall_warm_pool.rs",
          lang: "rust",
          code: `use stratabox_sdk::{FnCallArgs, GpuMode, StrataBoxClient};

let client = StrataBoxClient::from_env()?;

// Sub-5 ms warm Python pool (or GPU/MIG lease)
let fn_res = client
    .run_fncall(
        FnCallArgs::python("print(6 * 7)")
            .with_warm_python(true)
            .with_gpu_mode(GpuMode::None),
    )
    .await?;

println!("{} warm={}", fn_res.stdout.trim(), fn_res.warm_hit);`,
        },
        go: {
          filename: "fncall_warm_pool.go",
          lang: "go",
          code: `client := stratabox.NewDefaultClient()

// Sub-5 ms warm Python pool (or GPU/MIG lease)
fnRes, err := client.RunFnCall(ctx, &stratabox.FnCallArgs{
    Language:      "python",
    Code:          "print(6 * 7)",
    UseWarmPython: true,
    GPUMode:       stratabox.GPUModeNone,
})
if err != nil {
    log.Fatal(err)
}
fmt.Printf("%s warm=%v\\n", strings.TrimSpace(fnRes.Stdout), fnRes.WarmHit)`,
        },
        ts: {
          filename: "fncall_warm_pool.ts",
          lang: "ts",
          code: `import { StrataBoxClient } from "@stratabox/sdk";

await using client = new StrataBoxClient();

// Sub-5 ms warm Python pool (or GPU/MIG lease)
const fn = await client.runFnCall({
  language: "python",
  code: "print(6 * 7)",
  useWarmPython: true,
  gpuMode: "none",
});
console.log(fn.stdout.trim(), \`warm=\${fn.warmHit}\`);`,
        },
      },
      en: {
        tab: "FnCall",
        title: "Stateless fast path with warm Python and GPU pools",
        summary: "Container-isolated worker slots paired with pre-warmed Python 3 interpreters bypass the session multiplexer completely, sustaining 56,104 QPS at 1.00x skew across 10 Edges with < 5 ms server hits and NVIDIA GPU/MIG leases.",
        boundary: "Isolated container slot + warm Python worker pool + GPU/MIG lease",
        storage: "Read-only base rootfs + ephemeral tmpfs scratch workspace",
        control: "Private anonymous pipes (bypasses aether and chronus)",
        latency: "< 5 ms warm hit · 56,104 QPS on 10 Edges (6.18 ms E2E p50)",
        reclaim: "Constant-RAM worker pool reset on completion (105,000 calls, 0 leaks)",
        workloads: "Competitive programming judges, single-file snippets, GPU kernel benchmarks",
        diagram: {
          host: "Edge warm pool",
          channel: "Anonymous pipe",
          guest: "Pre-warmed Python worker",
          storage: "Read-only rootfs + tmpfs",
        },
      },
      zh: {
        tab: "FnCall",
        title: "内置预热 Python 与 GPU 池的无状态极速通道",
        summary: "容器化工作槽叠加常驻预热 Python 3 进程池，旁路会话多路复用开销，10 节点实测承载 56,104 QPS（1.00x 均衡度）与低于 5 ms 服务端热命中延迟，并支持 NVIDIA GPU/MIG 租约。",
        boundary: "独立容器工作槽 + 常驻 Python 进程池 + GPU/MIG 设备租约",
        storage: "隔离只读根文件系统 + 内存态 tmpfs 临时工作区",
        control: "私有匿名管道（跳过 aether 与 chronus）",
        latency: "< 5 ms 暖池命中 · 10 节点 56,104 QPS（6.18 ms 端到端 p50）",
        reclaim: "常驻固定内存池单次调用结束即刻复位（105,000 次调用 0 泄漏）",
        workloads: "算法判题（OJ）、单文件编译运行、GPU 算子微基准测试",
        diagram: {
          host: "Edge 暖池调度",
          channel: "匿名管道直连",
          guest: "预热 Python 工作进程",
          storage: "只读根 + tmpfs 临时层",
        },
      },
    },
    container: {
      id: "container",
      accent: COLORS.mid,
      snippets: {
        python: {
          filename: "container_fork_pty.py",
          lang: "python",
          code: `from stratabox import QoSClass, StrataBoxClient, StrataBoxContainerRunArgs

args = StrataBoxContainerRunArgs(
    base_layer="swebench/base:ubuntu22",
    toolkit_layers=["swebench/tk:django-4.1"],
    workspace_layers=["swebench/ws:django__django-11099"],
    qos_class=QoSClass.LS,
    knowledge_cutoff="2025-01-01T00:00:00Z",
    blocked_repos=["django/django"],
)
async with client.run_container(args) as sbx:
    print("Preview:", sbx.preview_url(8000))
    async with sbx.connect_pty(cols=120, rows=32) as pty:
        await pty.send_stdin(b"pytest -q\\nexit\\n")
        await pty.wait()
    # Branch 4 isolated CoW trajectories in parallel
    async with sbx.fork(count=4) as branches:
        await branches.run_shell_all("git status -s")`,
        },
        rust: {
          filename: "container_fork_pty.rs",
          lang: "rust",
          code: `use stratabox_sdk::{ContainerRunArgs, PtyConnectOptions, QoSClass};

let args = ContainerRunArgs::new()
    .with_base_layer("swebench/base:ubuntu22")
    .with_toolkit_layer("swebench/tk:django-4.1")
    .with_workspace_layer("swebench/ws:django__django-11099")
    .with_qos_class(QoSClass::LS)
    .with_knowledge_cutoff("2025-01-01T00:00:00Z")
    .with_blocked_repos(["django/django"]);

let sbx = client.run_container(args).await?;
println!("Preview: {}", sbx.preview_url(8000));
let pty = sbx.connect_pty(PtyConnectOptions::new().with_size(120, 32)).await?;
pty.send_stdin(b"pytest -q\\nexit\\n").await?;

// Branch 4 isolated CoW trajectories in parallel
let branches = sbx.fork(4).await?;
for branch in &branches {
    branch.stop().await?;
}
sbx.stop().await?;`,
        },
        go: {
          filename: "container_fork_pty.go",
          lang: "go",
          code: `sbx, err := client.RunContainer(ctx, &stratabox.ContainerRunArgs{
    BaseLayer:       "swebench/base:ubuntu22",
    ToolkitLayers:   []string{"swebench/tk:django-4.1"},
    WorkspaceLayers: []string{"swebench/ws:django__django-11099"},
    QoSClass:        stratabox.QoSLS,
    KnowledgeCutoff: "2025-01-01T00:00:00Z",
    BlockedRepos:    []string{"django/django"},
})
if err != nil {
    log.Fatal(err)
}
defer sbx.Close()

previewURL, _ := sbx.PreviewURL(8000)
fmt.Println("Preview:", previewURL)
pty, _ := sbx.ConnectPTY(ctx, stratabox.WithPtySize(120, 32))
defer pty.Close()
_ = pty.SendStdin(ctx, []byte("pytest -q\\nexit\\n"))
_, _ = pty.Wait(ctx)

// Branch 4 isolated CoW trajectories in parallel
branches, _ := sbx.ForkGroup(ctx, 4)
defer branches.Close()`,
        },
        ts: {
          filename: "container_fork_pty.ts",
          lang: "ts",
          code: `import { QoSClass, StrataBoxClient } from "@stratabox/sdk";

await using sbx = await client.runContainer({
  baseLayer: "swebench/base:ubuntu22",
  toolkitLayers: ["swebench/tk:django-4.1"],
  workspaceLayers: ["swebench/ws:django__django-11099"],
  qosClass: QoSClass.LS,
  knowledgeCutoff: "2025-01-01T00:00:00Z",
  blockedRepos: ["django/django"],
});

console.log("Preview:", sbx.previewUrl(8000));
await using pty = await sbx.connectPty({ cols: 120, rows: 32 });
await pty.sendStdin("pytest -q\\nexit\\n");
await pty.wait();

// Branch 4 isolated CoW trajectories in parallel
await using branches = await sbx.fork({ count: 4 });
await branches.runShellAll("git status -s");`,
        },
      },
      en: {
        tab: "Container",
        title: "Stateful Linux containers with CoW fork, GPU leasing & zero-wake I/O",
        summary: "Pure-Rust AF_NETLINK + global HASH_OF_MAPS eBPF containers combine hf:///s3:// 256 KiB EROFS layers, L7 Time-Machine cutoff filtering, sandbox.fork(N), WebSocket PTY (stratabox ssh), GPU/MIG leasing, and ~0.1 ms openat2 frozen file reads — scaling to 40,000 live containers (~13 MiB/sbx).",
        boundary: "Namespaces + pivot_root + Global eBPF + L7 Time-Machine + Landlock v8 + Seccomp",
        storage: "hf:// / s3:// 256 KiB EROFS + OverlayFS + CoW fork + frozen openat2 I/O",
        control: "Hidden UDS (--listen-fd 3) · 8-byte binary trailer RPC + WebSocket PTY",
        latency: "1,068.7/s burst · 50 SWE-bench in 9.7s (hf://) · 2.0 ms resume",
        reclaim: "~13 MiB RAM/sbx at 40,000 live · Edge hot-upgrade state.json re-attach",
        workloads: "SWE-bench rollouts, tree-search fork (verl/GRPO), CUDA/Triton RL, web previews",
        diagram: {
          host: "Edge + Global eBPF + L7",
          channel: "Hidden UDS + WS PTY",
          guest: "Namespaces + GPU/MIG",
          storage: "hf:// EROFS + CoW Fork",
        },
      },
      zh: {
        tab: "Container",
        title: "支持平行分叉、GPU 租约与零唤醒读写的有状态容器",
        summary: "融合纯 Rust AF_NETLINK、全局 HASH_OF_MAPS eBPF、hf:///s3:// 256 KiB 按需 EROFS 分层、L7 时间机器防污染、sandbox.fork(N) 分叉、WebSocket PTY（stratabox ssh）、有状态 GPU/MIG 租约与冻结态 openat2 零唤醒读写，10 节点承载 40,000 容器（~13 MiB/沙箱）。",
        boundary: "Namespaces + pivot_root + 全局 eBPF + L7 时间机器 + Landlock v8 + Seccomp",
        storage: "hf:// / s3:// 256 KiB EROFS + OverlayFS + CoW 分叉 + 冻结态 openat2 读写",
        control: "隐藏 UDS (--listen-fd 3) · 二进制尾帧 RPC + WebSocket PTY",
        latency: "突发 1,068.7/s · hf:// 9.7s 冷启 50 个 SWE-bench · 2.0 ms 唤醒",
        reclaim: "40,000 并发 ~13 MiB 内存/沙箱 · Edge 热升级 state.json 无损重纳管",
        workloads: "SWE-bench 评测、MCTS/GRPO 树搜索分叉 (verl)、CUDA 算子优化、Web 端口预览",
        diagram: {
          host: "Edge + 全局 eBPF + L7",
          channel: "隐藏 UDS + WS PTY",
          guest: "Namespaces + GPU/MIG",
          storage: "hf:// EROFS + CoW 分叉",
        },
      },
    },
    microvm: {
      id: "microvm",
      accent: COLORS.bot,
      snippets: {
        python: {
          filename: "microvm_snapshot.py",
          lang: "python",
          code: `from stratabox import StrataBoxClient, StrataBoxMicroVmRunArgs

async with StrataBoxClient() as client:
    # Firecracker v1.18+ KVM + snapshot pause
    args = StrataBoxMicroVmRunArgs(
        memory_limit_mb=256,
        cpu_cores_limit=2,
    )
    async with client.run_microvm(args) as uvm:
        await uvm.run_shell("echo GUEST_STATE_OK > /tmp/state.txt")
        # Snapshots VM state and exits VMM (0 RAM)
        await uvm.pause()
        # Transparently restores on next exec RPC
        res = await uvm.run_shell("cat /tmp/state.txt")
        print("Restored:", res.stdout.strip())`,
        },
        rust: {
          filename: "microvm_snapshot.rs",
          lang: "rust",
          code: `use stratabox_sdk::{MicroVmRunArgs, StrataBoxClient};

let client = StrataBoxClient::from_env()?;

// Firecracker v1.18+ KVM + snapshot pause
let uvm = client
    .run_microvm(
        MicroVmRunArgs::new()
            .with_memory_limit_mb(256)
            .with_cpu_cores_limit(2),
    )
    .await?;

uvm.run_shell("echo GUEST_STATE_OK > /tmp/state.txt").await?;
// Snapshots VM state and exits VMM (0 RAM)
uvm.pause().await?;
// Transparently restores on next exec RPC
let res = uvm.run_shell("cat /tmp/state.txt").await?;
println!("Restored: {}", res.stdout.trim());
uvm.stop().await?;`,
        },
        go: {
          filename: "microvm_snapshot.go",
          lang: "go",
          code: `client := stratabox.NewDefaultClient()

// Firecracker v1.18+ KVM + snapshot pause
uvm, err := client.RunMicroVM(ctx, &stratabox.MicroVMRunArgs{
    MemoryLimitMB: 256,
    CPUCoresLimit: 2,
})
if err != nil {
    log.Fatal(err)
}
defer uvm.Close()

_, _ = uvm.RunShell(ctx, "echo GUEST_STATE_OK > /tmp/state.txt")
// Snapshots VM state and exits VMM (0 RAM)
_, _ = uvm.Pause(ctx)
// Transparently restores on next exec RPC
res, _ := uvm.RunShell(ctx, "cat /tmp/state.txt")
fmt.Println("Restored:", strings.TrimSpace(res.Stdout))`,
        },
        ts: {
          filename: "microvm_snapshot.ts",
          lang: "ts",
          code: `import { StrataBoxClient } from "@stratabox/sdk";

await using client = new StrataBoxClient();

// Firecracker v1.18+ KVM + snapshot pause
await using uvm = await client.runMicroVm({
  memoryLimitMb: 256,
  cpuCoresLimit: 2,
});

await uvm.runShell("echo GUEST_STATE_OK > /tmp/state.txt");
// Snapshots VM state and exits VMM (0 RAM)
await uvm.pause();
// Transparently restores on next exec RPC
const res = await uvm.runShell("cat /tmp/state.txt");
console.log("Restored:", res.stdout.trim());`,
        },
      },
      en: {
        tab: "MicroVm",
        title: "Slim-kernel Firecracker KVM microVMs & snapshot clones",
        summary: "Custom 15.75 MiB 7.0.0-stratabox-microvm kernel (46 built-in drivers) and Power-of-k cached_snapshots routing deliver 189.5/s file-backed clones, 567 ms 4k p50, and ~19 MiB physical host RAM/VM across 4,535 live MicroVMs.",
        boundary: "Firecracker v1.18.0 + 15.75 MiB slim kernel + virtio-mmio + DAX",
        storage: "OverlayBD (ZFile + LSM-Tree) + ublk (io_uring/LoopFuse) + EROFS DAX + UFFD->file clone",
        control: "Firecracker vsock UDS multiplexed handshake",
        latency: "189.5/s clone (567 ms 4k p50) · 131.7/s slim cold · 218.5 ms batch resume",
        reclaim: "~19 MiB RAM/cloned VM (4,535 live) · ~63 MiB slim cold · 6.26 GiB batch freed",
        workloads: "Untrusted root or kernel security tasks, high-risk code, Docker-in-VM",
        diagram: {
          host: "Firecracker v1.18+ VMM",
          channel: "vsock UDS multiplex",
          guest: "15.75M slim kernel + agent",
          storage: "OverlayBD + ublk + DAX",
        },
      },
      zh: {
        tab: "MicroVm",
        title: "15.75 MiB 精简内核微虚拟机与跨节点快照克隆",
        summary: "搭载 15.75 MiB 7.0.0-stratabox-microvm 精简内核（46 项内建驱动）与 cached_snapshots Power-of-k 亲和路由，实现 189.5/s 文件快照克隆、4k 规模 567 ms p50，4,535 台并发下仅占 ~19 MiB 物理内存/VM。",
        boundary: "Firecracker v1.18.0 + 15.75 MiB 精简内核 + virtio-mmio + DAX",
        storage: "OverlayBD (ZFile + LSM-Tree) + ublk (io_uring/LoopFuse) + EROFS DAX + 跨节点快照克隆",
        control: "Firecracker vsock UDS 多路复用握手协议",
        latency: "克隆 189.5/s（4k p50 567 ms）· 精简冷启 131.7/s · 批量唤醒 218.5 ms",
        reclaim: "克隆 ~19 MiB 物理内存/VM (4,535 存活) · 冷启 ~63 MiB · 批量释放 6.26 GiB",
        workloads: "内核或 Root 权限安全攻防、不可信高危代码、Docker-in-VM",
        diagram: {
          host: "Firecracker v1.18+ VMM",
          channel: "vsock UDS 多路复用",
          guest: "15.75M 精简内核 + 代理",
          storage: "OverlayBD + ublk + DAX",
        },
      },
    },
    fullvm: {
      id: "fullvm",
      accent: COLORS.bot,
      snippets: {
        python: {
          filename: "fullvm_desktop.py",
          lang: "python",
          code: `from stratabox import QoSClass, StrataBoxClient, StrataBoxVmRunArgs

async with StrataBoxClient() as client:
    # QEMU/KVM (q35) + AF_VSOCK + virtio-gpu DRM
    args = StrataBoxVmRunArgs(
        vm_image="base:fullvm",
        memory_limit_mb=2048,
        cpu_cores_limit=4,
        qos_class=QoSClass.BE,
    )
    async with client.run_vm(args) as vm:
        res = await vm.run_shell("ls -l /dev/dri/card0 && uname -r")
        print(res.stdout.strip())`,
        },
        rust: {
          filename: "fullvm_desktop.rs",
          lang: "rust",
          code: `use stratabox_sdk::{QoSClass, StrataBoxClient, VmRunArgs};

let client = StrataBoxClient::from_env()?;

// QEMU/KVM (q35) + AF_VSOCK + virtio-gpu DRM
let vm = client
    .run_vm(
        VmRunArgs::new()
            .with_vm_image("base:fullvm")
            .with_memory_limit_mb(2048)
            .with_cpu_cores_limit(4)
            .with_qos_class(QoSClass::BE),
    )
    .await?;

let res = vm.run_shell("ls -l /dev/dri/card0 && uname -r").await?;
println!("{}", res.stdout.trim());
vm.stop().await?;`,
        },
        go: {
          filename: "fullvm_desktop.go",
          lang: "go",
          code: `client := stratabox.NewDefaultClient()

// QEMU/KVM (q35) + AF_VSOCK + virtio-gpu DRM
vm, err := client.RunVM(ctx, &stratabox.VMRunArgs{
    VMImage:       "base:fullvm",
    MemoryLimitMB: 2048,
    CPUCoresLimit: 4,
    QoSClass:      stratabox.QoSBE,
})
if err != nil {
    log.Fatal(err)
}
defer vm.Close()

res, _ := vm.RunShell(ctx, "ls -l /dev/dri/card0 && uname -r")
fmt.Println(strings.TrimSpace(res.Stdout))`,
        },
        ts: {
          filename: "fullvm_desktop.ts",
          lang: "ts",
          code: `import { QoSClass, StrataBoxClient } from "@stratabox/sdk";

await using client = new StrataBoxClient();

// QEMU/KVM (q35) + AF_VSOCK + virtio-gpu DRM
await using vm = await client.runVm({
  vmImage: "base:fullvm",
  memoryLimitMb: 2048,
  cpuCoresLimit: 4,
  qosClass: QoSClass.BE,
});

const res = await vm.runShell("ls -l /dev/dri/card0 && uname -r");
console.log(res.stdout.trim());`,
        },
      },
      en: {
        tab: "FullVm",
        title: "Full QEMU/KVM virtualization with DRM graphics",
        summary: "Boot composable rootfs layers or full qcow2/raw OS disks on QEMU/KVM (q35,accel=kvm) with 16,384-CID RAII AF_VSOCK leases, scaling to 1,600 live 512 MiB VMs across 10 Edges (39.8/s peak, 167.6 ms fleet exec p99).",
        boundary: "QEMU/KVM (q35,accel=kvm) + virtio-pmem DAX + virtio-gpu-pci DRM",
        storage: "Composable rootfs or qcow2/raw OS disk + OverlayBD (ZFile + LSM) & ublk CoW snapshots",
        control: "Kernel /dev/vhost-vsock (AF_VSOCK, 16,384-CID RAII lease pool)",
        latency: "39.8/s burst (2,884 ms p50) · 167.6 ms exec p99 @ 1,600 live",
        reclaim: "~265 MiB RAM/VM (512M spec) · QMP pause + 241.5 ms auto-resume (8.56 GiB freed)",
        workloads: "OSWorld and WebArena GUI agents, custom OS kernels, DRM graphics rendering",
        diagram: {
          host: "QEMU/KVM (q35)",
          channel: "Kernel AF_VSOCK",
          guest: "Full OS + virtio-gpu DRM",
          storage: "OverlayBD + ublk / qcow2",
        },
      },
      zh: {
        tab: "FullVm",
        title: "支持 DRM 图形渲染的完整 QEMU/KVM 虚拟机",
        summary: "基于 QEMU/KVM（q35,accel=kvm）启动分层根文件系统或完整 qcow2/raw 镜像，配备 16,384 容量 RAII AF_VSOCK 租约池，10 节点实测稳定运行 1,600 台 512 MiB 虚拟机（峰值 39.8/s，全量 exec p99 167.6 ms）。",
        boundary: "QEMU/KVM (q35,accel=kvm) + virtio-pmem DAX + virtio-gpu-pci DRM",
        storage: "分层只读根文件系统或完整 qcow2/raw 镜像 + OverlayBD (ZFile + LSM) 与 ublk CoW 快照",
        control: "内核 /dev/vhost-vsock 原生 AF_VSOCK（16,384 CID 租约池）",
        latency: "集群突发 39.8/s（p50 2,884 ms）· 1,600 并发 exec p99 167.6 ms",
        reclaim: "~265 MiB 物理内存/VM (512M 规格) · QMP 暂停 + 241.5 ms 唤醒（释放 8.56 GiB）",
        workloads: "OSWorld / WebArena 桌面智能体、异构完整操作系统、DRM 图形渲染",
        diagram: {
          host: "QEMU/KVM (q35)",
          channel: "内核原生 AF_VSOCK",
          guest: "完整 OS + virtio-gpu DRM",
          storage: "OverlayBD + ublk / qcow2",
        },
      },
    },
  };

  const BACKEND_MATRIX = {
    headers: {
      en: ["Backend", "Isolation", "Storage", "Control channel", "Startup & verified scale", "Best for"],
      zh: ["后端", "隔离边界", "根文件系统与存储", "控制通道", "启动与实测规模", "适用场景"],
    },
    rows: [
      {
        id: "fncall",
        name: "FnCall",
        en: [
          "FnCall",
          "Container slot + warm Python pool + GPU/MIG lease",
          "Read-only rootfs + ephemeral tmpfs",
          "Anonymous pipes",
          "< 5 ms warm · 56,104 QPS (1.00x skew)",
          "OJ judges, snippets, GPU kernel benchmarks",
        ],
        zh: [
          "FnCall",
          "容器槽 + 预热 Python 池 + GPU/MIG 租约",
          "只读根 + 内存态 tmpfs",
          "匿名管道直连",
          "< 5 ms 暖池 · 56,104 QPS (1.00x)",
          "算法判题、单文件运行、GPU 算子基准",
        ],
      },
      {
        id: "container",
        name: "Container",
        en: [
          "Container",
          "Namespaces + pivot_root + AppArmor + Landlock v8 + Seccomp + eBPF",
          "Composable EROFS (256 KiB FUSE) + OverlayFS",
          "Hidden UDS (--listen-fd 3)",
          "1,068.7/s burst · 40,000 live (~13 MiB, 2.0 ms resume)",
          "SWE-bench repair, multi-turn agents, builds",
        ],
        zh: [
          "Container",
          "Namespaces + pivot_root + AppArmor + Landlock v8 + Seccomp + eBPF",
          "可组合 EROFS（256 KiB FUSE）+ OverlayFS",
          "隐藏 UDS (--listen-fd 3)",
          "突发 1,068.7/s · 40,000 存活 (~13 MiB, 2.0 ms 唤醒)",
          "SWE-bench 修复、多轮终端代理、工具链构建",
        ],
      },
      {
        id: "microvm",
        name: "MicroVm",
        en: [
          "MicroVm",
          "Firecracker v1.18.0 + 15.75 MiB slim kernel + DAX",
          "OverlayBD + ublk CoW + UFFD->file clone + DAX",
          "vsock UDS multiplex",
          "189.5/s clone · 4,535 live (~19 MiB/VM)",
          "Untrusted root, kernel security, Docker-in-VM",
        ],
        zh: [
          "MicroVm",
          "Firecracker v1.18.0 + 15.75 MiB 精简内核 + DAX",
          "OverlayBD + ublk CoW + 跨节点快照克隆 + DAX",
          "vsock UDS 多路复用",
          "克隆 189.5/s · 4,535 存活 (~19 MiB/VM)",
          "内核/Root 安全攻防、高危代码、Docker-in-VM",
        ],
      },
      {
        id: "fullvm",
        name: "FullVm",
        en: [
          "FullVm",
          "QEMU/KVM (q35) + virtio-pmem DAX + virtio-gpu DRM",
          "Composable rootfs or qcow2/raw + OverlayBD + ublk",
          "Kernel AF_VSOCK (16,384 CIDs)",
          "39.8/s · 1,600 live (167.6 ms exec p99)",
          "OSWorld/WebArena GUI, custom OS, DRM graphics",
        ],
        zh: [
          "FullVm",
          "QEMU/KVM (q35) + virtio-pmem DAX + virtio-gpu DRM",
          "分层根或 qcow2/raw + OverlayBD + ublk",
          "内核 AF_VSOCK（16,384 CID）",
          "39.8/s · 1,600 存活 (exec p99 167.6 ms)",
          "OSWorld/WebArena 桌面代理、异构 OS、图形渲染",
        ],
      },
    ],
  };

  Object.assign(parts, {
    backends: BACKENDS,
    backendMatrix: BACKEND_MATRIX,
  });
})();

/* MimicDuo Bilingual Dictionary (EN / ZH) — Story-First Project Website
 * Synced strictly with the finalized paper (MotrixGrad + MimicDuo, 129,514 BONES-SEED clips).
 * Shares localStorage key `mimicduo_lang` with /paper/ ("bi" maps cleanly to "zh" on /).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "mimicduo_lang";

  const DICT = {
    en: {
      page_title: "MimicDuo: Co-Designed Differentiable Physics and Policy Learning for General Humanoid Motion Tracking in Minutes",

      // Nav & Controls
      nav_film: "Film",
      nav_scale: "Compute Scale",
      nav_gallery: "Motions",
      nav_hardware: "Real Robot",
      nav_engine: "MotrixGrad",
      nav_method: "How It Works",
      nav_results: "Results",
      nav_embodiments: "Cross-Embodiment",
      nav_limitations: "Limitations",
      nav_citation: "BibTeX",
      nav_paper: "Paper ↗",
      menu_toggle: "Toggle section menu",
      aria_sections: "Page sections",
      aria_mobile_sections: "Mobile sections",
      aria_language: "Language switcher",
      aria_theme: "Toggle dark mode",
      aria_film: "Launch Film",
      aria_scale: "Training compute comparison",
      aria_scale_bars: "Logarithmic total GPU compute comparison across methods",
      aria_gallery: "Motion gallery",
      aria_filter: "Filter motion gallery by humanoid",
      aria_clip: "Select motion clip",
      aria_hardware: "Real-world hardware validation",
      aria_engine: "MotrixGrad differentiable physics engine",
      aria_method: "How MimicDuo works",
      aria_results: "Core findings, convergence, and radar profile",
      aria_conv_metric: "Select convergence metric",
      aria_embodiments: "Cross-embodiment transfer",
      aria_limitations: "Scope and limitations",
      aria_citation: "Citation and BibTeX",

      // Hero
      hero_display_html: 'Zero world model. <span class="hero-display-accent">Zero failures.</span>',
      hero_oneliner_html:
        "One policy tracks all <strong>129,514</strong> motions in minutes on a single consumer GPU — through co-designed differentiable physics, not a learned world model, with native <strong>CUDA</strong>, <strong>ROCm</strong>, and <strong>Metal</strong> support.",
      hero_paper_title:
        "MimicDuo: Co-Designed Differentiable Physics and Policy Learning for General Humanoid Motion Tracking in Minutes",
      cta_read_paper: "Read Interactive Paper",
      cta_arxiv: "arXiv",
      cta_real_robot: "Real-Robot G1",
      cta_replay_intro: "↻ Replay Intro",
      hero_skip: "Skip intro",

      // 0. Launch Film
      film_eyebrow: "LAUNCH FILM",
      film_title: "Exact Physics at Full-Catalog Scale",
      film_play_btn: "Play Launch Film",
      film_play: "Play film",
      film_pause: "Pause film",
      film_progress: "Launch film progress",
      film_mute_aria: "Mute audio",
      film_unmute_aria: "Unmute audio",

      // 1. Compute Scale (Logarithmic)
      scale_eyebrow: "COMPUTE SCALE",
      scale_headline_html: "From a week on a cluster<br>to minutes on one GPU.",
      scale_lead_html:
        "General whole-body tracking across 129,514 motions moved from cluster-scale RL to learned world models. MimicDuo shows that a world model is not required: exact differentiable physics reaches zero failures in <strong>1.4&nbsp;GPU-min</strong> on NVIDIA RTX&nbsp;5090 (CUDA), <strong>5.2&nbsp;GPU-min</strong> on AMD Radeon PRO W7900 (ROCm), and <strong>7.9&nbsp;GPU-min</strong> on Apple M5 Max (Metal, 3.83&nbsp;GiB unified memory).",
      scale_footnote:
        "Logarithmic (log₁₀) total GPU-compute scale (shorter is faster). Hardware and paradigms differ across methods: SONIC (128× L40, 7 days ≈ 21,504 GPU-h), SuperMimic (2× H100, 19.6 GPU-h), MimicNow (1× RTX 5090, 15 GPU-min), and MimicDuo across three native GPU backends — CUDA (RTX 5090, 1.4 GPU-min, n=3), ROCm/HIP (Radeon PRO W7900, 5.2 GPU-min, it=3,950 zero scON fails), and Metal+MLX (Apple M5 Max, 7.9 GPU-min @ 4k release, zero scON fails at it=3,950).",

      // 2. Motion Gallery
      gal_eyebrow: "MOTION GALLERY",
      gal_title: "Every motion. One policy.",
      gal_sub: "Physically simulated whole-body rollouts across Unitree G1 (29-DoF) and EngineAI T800 (25-DoF).",
      gal_filter_all: "All (17)",
      gal_filter_g1: "Unitree G1 (8)",
      gal_filter_t800: "EngineAI T800 (9)",
      gal_prev: "Previous motion clip",
      gal_next: "Next motion clip",
      video_play: "Play or pause video",
      video_progress: "Seek video position",
      video_fullscreen: "Toggle fullscreen",

      // 3. Real-Robot G1
      hw_eyebrow: "REAL-WORLD HARDWARE",
      hw_title: "Sim to real. Zero-shot.",
      hw_sub:
        "Trained in differentiable simulation with deployable onboard observations (proprioception, local kinematics, and pelvis orientation) and transferred directly to a physical Unitree G1.",
      hw_replay: "Replay Flip (3.7 s)",
      hw_slow: "0.25× Slow-Mo",
      hw_paper_link: "Section 6 in Paper →",
      hw_shots_hint: "Click any phase keyframe to jump to that moment:",
      hw_p1: "Crouch",
      hw_p2: "Takeoff",
      hw_p3: "Inverted",
      hw_p4: "Landing",
      hw_p5: "Recovery",
      hw_note:
        "Unedited 7.4 s capture of a standing backflip on Unitree G1 — from preparation crouch through airborne inversion to stable double-stance recovery.",

      // 4. MotrixGrad Differentiable Physics Engine
      eng_eyebrow: "DIFFERENTIABLE PHYSICS ENGINE",
      eng_title: "MotrixGrad: Exact physics across CUDA, ROCm & Metal.",
      eng_lead_html:
        'Two-horizon training without a world model demands fast forward rollouts and compact backward memory on a single GPU. Building on <a class="inline-ext-link" href="https://motrixsim.motphys.com/" target="_blank" rel="noopener"><strong>MotrixSim</strong></a>, we specialize <strong>MotrixGrad</strong> to a fixed humanoid topology and implement native solvers across <strong>NVIDIA CUDA</strong>, <strong>AMD ROCm/HIP</strong>, and <strong>Apple Metal + MLX</strong>.',
      eng_p1_kicker: "01 · Coupled Dynamics",
      eng_p1_title: "Discrete impulse balance",
      eng_p1_body_html:
        "Solves implicit PD actuation, torque limits, joint limits, and foot–ground contact impulses together in one strictly convex velocity-level system (<code>4 × 5 ms</code> substeps), avoiding contact–actuation stiffness oscillations.",
      eng_p2_kicker: "02 · Constant Memory",
      eng_p2_title: "Implicit adjoint differentiation",
      eng_p2_body_html:
        "Differentiates implicitly through the converged equilibrium via a single sparse Cholesky adjoint solve instead of unrolling Newton iterations, keeping engine Fwd+VJP memory at <strong>0.13–0.74&nbsp;GiB</strong> across platforms.",
      eng_p3_kicker: "03 · Native Multi-Silicon",
      eng_p3_title: "Warp/SIMD-specialized kernels & capsule barrier",
      eng_p3_body_html:
        "Compiles the fixed mass-matrix sparsity into 32-lane warp/wavefront/SIMD-group kernels across CUDA, Wave32 HIP, and MSL 3.1—paired with analytic capsule-clearance costs for smooth self-collision avoidance.",
      eng_chart_heading: "Cross-Platform Engine Comparison at 16,384 Parallel Environments (4 × 5 ms)",
      eng_chart_caption:
        "Standalone engine microbenchmarks (identical bones_seed_dyn protocol; neural networks excluded). MotrixGrad reaches 6.67 M/s (CUDA RTX 5090, 5.2× MuJoCo-Warp), 6.91 M/s (ROCm W7900, 5.4×), and 2.56 M/s (Metal M5 Max, 2.0×). *Memory note: CUDA and ROCm report isolated-process GPU VRAM including runtime context; Metal reports MLX peak GPU allocator memory on unified memory (0.092 GiB process RSS; full-library training peaks at 3.83 GiB unified vs. 18.4 GiB ROCm and 19.1 GiB CUDA).",
      eng_paper_hint:
        "Scaling curves across 1k–32k environments, RTX 6000D numbers, and finite-difference gradient checks are reported in Sections 3 & 5.2 of the paper.",
      eng_paper_cta: "Engine Details in Paper →",

      // 5. How It Works
      method_eyebrow: "HOW IT WORKS",
      method_title: "Two horizons. One physics engine.",
      method_lead_html:
        "At 100,000-motion scale, pose error is local, whereas falls often come from yaw or gait-phase drift that started seconds earlier. Finding drift only needs full-clip forward rollouts, and fixing it only needs short-window gradients — so <strong>the state, not the gradient, crosses the long horizon</strong>.",
      idea1_title: "Let states—not gradients—cross the long horizon",
      idea1_sub: "Long-horizon forward screening · Short-horizon analytic gradients",
      idea1_body_html:
        "Periodically, a deterministic policy sweeps the full library from frame 0 and caches the exact off-reference states reached before instability. Short closed-loop windows (≤ <strong>0.48&nbsp;s</strong>) branch directly from those states on the <strong>exact same dynamics</strong>—requiring no world model and no state conversion.",
      idea2_title: "Direct max-entropy gradients with a distributional value",
      idea2_sub: "Deployable onboard obs · Z₂ mirror symmetry · Anytime EMA",
      idea2_body_html:
        "Instead of two-stage action regression, MimicDuo backpropagates reparameterized maximum-entropy physics gradients directly into a mirror-equivariant (<code>Z₂</code>) policy with an <code>HL-Gauss</code> distributional critic, turning left–right symmetry into block-diagonal acceleration and keeping deliverable EMA weights throughout training.",
      flow_caption:
        "Overview of MimicDuo (Paper Fig. 2). (a) Short-horizon closed-loop optimization backpropagates physics gradients through MotrixGrad over ≤ 0.48 s. (b) Long-horizon forward rollouts sweep the motion library and cache pre-failure states into the branch pool, stopping gradients across windows.",
      method_paper_hint:
        "Full formulation, reward/boundary costs, and system schedules (Eqs. 1–8) are detailed in Section 4 & Appendix A of the paper.",
      method_paper_cta: "Read Method in Interactive Paper →",

      // 6. Core Takeaways + Convergence & Radar
      res_eyebrow: "KEY RESULTS",
      res_title: "Full-Library Benchmark & Key Findings",
      res_lead_html:
        "All policies are moved out of their training engines and evaluated from raw frame 0 in independent <strong>MuJoCo-Warp</strong> with body self-collision forces enabled (<code>scON</code>) across all <strong>129,514</strong> BONES-SEED motions on a single RTX&nbsp;5090 (3 seeds).",
      tk1_kicker: "01 · Full-Library Convergence",
      tk1_title: "Matches world-model speed, reaches zero failures across all seeds",
      tk1_body_html:
        "One continuous run hits zero standard-criterion failures at <strong>83.8&nbsp;s</strong>, surpasses the fastest world-model baseline (XMimic-v6) at equal <strong>85&nbsp;s</strong> time, and reaches <strong>0 failures across all 3 seeds</strong> in three simulators at <strong>15.3&nbsp;min</strong> (<code>0.9728</code> return, <code>0.29%</code> self-contact).",
      tk2_kicker: "02 · Global Accuracy & Transfer",
      tk2_unit: "global drift",
      tk2_title: "Sharper global trajectories and strongest zero-shot transfer",
      tk2_body_html:
        "Differentiating exact rigid-body dynamics from reached states cuts global MPJPE to <strong>49.5&nbsp;mm</strong> (~30% below XMimic-v6, ~40% below MimicNow), achieves the highest zero-shot return on 40 unseen long LAFAN1 motions (<strong>0.83</strong> vs. 0.73), and records the fewest strong-push failures (<strong>0.3</strong> vs. 2.7).",
      tk3_kicker: "03 · Two Scientific Findings",
      tk3_unit: "& scON",
      tk3_title: "A physical window lower bound and why self-collision matters",
      tk3_body_html:
        "Controlled tests reveal a ~<strong>0.48&nbsp;s</strong> lower bound on the short window—matching one foot exchange and landing unload—below which tail failures plateau at 27–33. Evaluating with live self-collision forces (<code>scON</code>) separates policies whose nominal errors look nearly identical.",
      conv_heading: "Full-Library Convergence & Six-Metric Profile (129,514 Motions · Live scON)",
      conv_m_ret: "Normalized Return ↑",
      conv_m_fails: "Failed Motions ↓",
      conv_caption:
        "(a) Normalized return and (b) failed motions vs. end-to-end wall-clock time from process start to weight delivery (log₂ scale, solo RTX 5090; † RTX 6000D; hollow = n=1, filled = n=2–3). (c) Six-metric scON profile (outer is better; axes b, e, f log-scaled). Hover any legend entry, point, or radar polygon to highlight across all three panels.",
      bridge_eyebrow: "FULL EMPIRICAL STUDY IN THE PAPER",
      bridge_title: "All 11 baselines, engine microbenchmarks, ablations & 60-min curves",
      bridge_desc:
        "For complete scON and scOFF tables, engine scaling, controlled design ablations, Hard-Tail (2,446 clips), strong-push stress tests, and paired 388,542-rollout cross-simulator audits, open the interactive bilingual paper.",
      bridge_btn_results: "Open Interactive Paper →",

      // 7. Cross-Embodiment
      emb_eyebrow: "CROSS-EMBODIMENT",
      emb_title: "Same co-design across humanoids.",
      emb_lead_html:
        "While the main paper focuses on Unitree G1 (including real-robot backflip deployment), the same engine–algorithm co-design transfers cleanly to a full-size, heavier humanoid morphology: <strong>EngineAI T800</strong>.",
      tag_paper_primary: "Main Paper + Real Robot",
      tag_ext_showcase: "Extended Cross-Embodiment",
      emb_g1_specs: "29 DoF · 30 bodies · 1.32 m",
      emb_g1_desc_html:
        "Single continuous run on <strong>129,514</strong> BONES-SEED clips: <strong>83.8&nbsp;s</strong> zero-fail milestone to <strong>15.3&nbsp;min</strong> zero falls across all 3 seeds (<code>0.9728</code> scON return, <code>16.0 mm</code> local / <code>49.5 mm</code> global MPJPE), plus zero-shot physical backflip.",
      emb_t800_specs: "25 DoF · 26 bodies · 1.74 m · 84.9 kg",
      emb_t800_desc_html:
        "Fixed-topology solver regenerated for a full-size humanoid and trained end-to-end on a single GPU across <strong>129,300</strong> retargeted motions, reaching <strong>99.83%</strong> strict success (<code>24.5 mm</code> local MPJPE) under live <code>scON</code> without a world model.",
      emb_watch_g1: "Watch 8 G1 rollouts in gallery ↑",
      emb_watch_t800: "Watch 9 T800 rollouts in gallery ↑",

      // 8. Limitations (Standalone)
      lim_eyebrow: "LIMITATIONS",
      lim_title: "Scope & Boundaries",
      lim1_html:
        "<strong>Contact modeling:</strong> Self-collision during training uses a differentiable capsule-clearance cost rather than solved impulses, and training termination tracks pelvis height and uprightness (full 3D orientation is tracked under the strict evaluation criterion).",
      lim2_html:
        "<strong>Fixed-topology specialization:</strong> MotrixGrad's speed comes from specializing to a fixed rigid-body tree; adapting to a new robot morphology requires regenerating the solver kernels and verifying their gradients.",
      lim3_html:
        "<strong>Deployment setting:</strong> The policy takes pelvis orientation (including yaw) and a 0.88&nbsp;s reference look-ahead; the real-robot backflip is a qualitative demonstration, while external-localization-free teleoperation and repeated hardware trials remain future work.",

      // 9. Citation (Standalone)
      cit_eyebrow: "CITATION",
      cit_title: "Cite MimicDuo",
      bibtex_label: "BibTeX",
      bibtex_copy: "Copy BibTeX",
      bibtex_copied: "Copied",

      // Footer
      footer_left: "Motphys · MimicDuo",
      footer_paper: "Interactive Paper ↗",
    },

    zh: {
      page_title: "MimicDuo：可微物理与策略学习协同设计的分钟级通用人形机器人动作跟踪",

      // Nav & Controls
      nav_film: "影片",
      nav_scale: "算力效率",
      nav_gallery: "动作演示",
      nav_hardware: "真机验证",
      nav_engine: "可微物理引擎",
      nav_method: "核心方法",
      nav_results: "核心结论",
      nav_embodiments: "跨本体迁移",
      nav_limitations: "适用边界",
      nav_citation: "引用",
      nav_paper: "论文 ↗",
      menu_toggle: "展开或收起页面导航",
      aria_sections: "页面导航",
      aria_mobile_sections: "移动端导航",
      aria_language: "语言切换",
      aria_theme: "切换深色或浅色模式",
      aria_film: "发布影片",
      aria_scale: "训练算力对比",
      aria_scale_bars: "各方法总训练算力对数对比",
      aria_gallery: "动作演示画廊",
      aria_filter: "按人形本体筛选动作画廊",
      aria_clip: "选择演示片段",
      aria_hardware: "真机硬件验证",
      aria_engine: "MotrixGrad 可微物理引擎",
      aria_method: "MimicDuo 核心原理",
      aria_results: "核心结论、收敛曲线与六维雷达图",
      aria_conv_metric: "选择收敛曲线指标",
      aria_embodiments: "跨本体泛化展示",
      aria_limitations: "适用边界与局限性",
      aria_citation: "论文引用与 BibTeX",

      // Hero
      hero_display_html: '无需世界模型。<span class="hero-display-accent">全库零失败。</span>',
      hero_oneliner_html:
        "单张消费级显卡、数分钟内训练出单一全身策略，覆盖 <strong>129,514</strong> 条动作——依靠协同设计的可微物理仿真而非世界模型，原生支持 <strong>CUDA</strong>、<strong>ROCm</strong>、<strong>Metal</strong> 三大平台。",
      hero_paper_title: "MimicDuo：可微物理与策略学习协同设计的分钟级通用人形机器人动作跟踪",
      cta_read_paper: "阅读交互式论文",
      cta_arxiv: "arXiv",
      cta_real_robot: "Unitree G1 真机",
      cta_replay_intro: "↻ 重播片头",
      hero_skip: "跳过片头",

      // 0. Launch Film
      film_eyebrow: "发布影片",
      film_title: "全库尺度的精确可微物理",
      film_play_btn: "播放发布影片",
      film_play: "播放影片",
      film_pause: "暂停影片",
      film_progress: "发布影片进度",
      film_mute_aria: "静音",
      film_unmute_aria: "取消静音",

      // 1. Compute Scale (Logarithmic)
      scale_eyebrow: "算力效率",
      scale_headline_html: "从集群七天，<br>到单卡数分钟。",
      scale_lead_html:
        "十万级动作库的通用人形跟踪经历了从百卡集群强化学习到世界模型的演进。MimicDuo 证明无需世界模型同样可以做到：精确可微物理在 NVIDIA RTX&nbsp;5090（CUDA）仅需 <strong>1.4&nbsp;GPU-min</strong>，在 AMD Radeon PRO W7900（ROCm）仅需 <strong>5.2&nbsp;GPU-min</strong>，在 Apple M5 Max（Metal，仅 3.83&nbsp;GiB 统一内存）仅需 <strong>7.9&nbsp;GPU-min</strong> 即可完成十万动作库训练。",
      scale_footnote:
        "横轴采用总训练算力对数刻度（log₁₀，GPU-min / GPU-h，越短越省算力）。各方法硬件与范式不同：SONIC（128× L40，7 天 ≈ 21,504 GPU-h）、SuperMimic（2× H100，19.6 GPU-h）、MimicNow（1× RTX 5090，15 GPU-min），以及 MimicDuo 三大原生 GPU 后端——CUDA（RTX 5090，1.4 GPU-min，n=3）、ROCm/HIP（Radeon PRO W7900，5.2 GPU-min，3,950 步 scON 零失败）与 Metal+MLX（Apple M5 Max，7.9 GPU-min 4k 发布检查点，3,950 步 scON 零失败）。",

      // 2. Motion Gallery
      gal_eyebrow: "动作演示",
      gal_title: "十万动作，单一策略。",
      gal_sub: "Unitree G1（29 自由度）与 EngineAI T800（25 自由度）全身物理仿真演示。",
      gal_filter_all: "全部（17）",
      gal_filter_g1: "Unitree G1（8）",
      gal_filter_t800: "EngineAI T800（9）",
      gal_prev: "上一条演示",
      gal_next: "下一条演示",
      video_play: "播放或暂停视频",
      video_progress: "拖动视频进度",
      video_fullscreen: "切换全屏",

      // 3. Real-Robot G1
      hw_eyebrow: "真机实验验证",
      hw_title: "从仿真到真机，零样本迁移。",
      hw_sub:
        "在可微物理仿真中仅使用可部署机载观测（本体感知、局部运动学与骨盆朝向）训练，零样本直接部署至真实 Unitree G1 人形机器人。",
      hw_replay: "重播空翻（3.7 s）",
      hw_slow: "0.25× 慢放",
      hw_paper_link: "查看论文第 6 节 →",
      hw_shots_hint: "点击下方任意相位关键帧，直接定位到对应时刻：",
      hw_p1: "下蹲蓄力",
      hw_p2: "摆臂起跳",
      hw_p3: "空中倒立",
      hw_p4: "屈膝落地",
      hw_p5: "恢复直立",
      hw_note:
        "7.4 秒无剪辑真实拍摄的 Unitree G1 原地后空翻，完整呈现从下蹲蓄力、空中翻转到双足落地缓冲恢复的全过程。",

      // 4. MotrixGrad Differentiable Physics Engine
      eng_eyebrow: "可微物理引擎",
      eng_title: "MotrixGrad：原生支持 CUDA、ROCm 与 Metal 的可微物理引擎。",
      eng_lead_html:
        '无世界模型的双视界训练要求单卡同时具备高速前向筛查与极低反向显存。基于 <a class="inline-ext-link" href="https://motrixsim.motphys.com/" target="_blank" rel="noopener"><strong>MotrixSim</strong></a> 的动力学公式，我们将 <strong>MotrixGrad</strong> 特化到固定人形拓扑，并原生实现于 <strong>NVIDIA CUDA</strong>、<strong>AMD ROCm/HIP</strong> 与 <strong>Apple Metal + MLX</strong> 三大计算平台。',
      eng_p1_kicker: "01 · 耦合动力学",
      eng_p1_title: "离散冲量平衡求解",
      eng_p1_body_html:
        "在速度级将隐式 PD 驱动、力矩限幅、关节限位与足地摩擦接触冲量放入同一严格凸非线性方程联立求解（每 50 Hz 控制步含 <code>4 × 5 ms</code> 子步），避免高刚度接触振荡。",
      eng_p2_kicker: "02 · 常量反向显存",
      eng_p2_title: "隐式伴随微分",
      eng_p2_body_html:
        "不在计算图中展开牛顿迭代，而是对收敛后的平衡方程做一次稀疏 Cholesky 伴随线性求解回传梯度；三平台前向+反向引擎显存仅 <strong>0.13–0.74&nbsp;GiB</strong>，不随迭代次数增长。",
      eng_p3_kicker: "03 · 多芯片原生后端",
      eng_p3_title: "32 通道并行特化与可微胶囊势垒",
      eng_p3_body_html:
        "利用已知刚体拓扑将质量矩阵稀疏结构固化为 32 通道一环境并行核函数（CUDA Warp / HIP Wave32 / Metal SIMD-group），并配合可微胶囊间隙代价平滑避免肢体自碰撞。",
      eng_chart_heading: "三平台 16,384 并行环境引擎效率与显存对比（4 × 5 ms）",
      eng_chart_caption:
        "独立引擎微基准实测（统一 bones_seed_dyn 协议，不含神经网络）。MotrixGrad 前向吞吐在 CUDA RTX 5090 达 6.67 M/s（MuJoCo-Warp 的 5.2×）、ROCm W7900 达 6.91 M/s（5.4×）、Apple Metal M5 Max 达 2.56 M/s（2.0×）。*显存口径说明：CUDA 与 ROCm 统计含运行时上下文的独立进程显存，Metal 统计统一内存下的 MLX 峰值 GPU 分配（进程常驻内存 0.092 GiB；全库完整训练峰值为 Metal 3.83 GiB、ROCm 18.4 GiB、CUDA 19.1 GiB）。",
      eng_paper_hint:
        "1k–32k 环境扩展曲线、RTX 6000D 数据及有限差分梯度精度验证详见论文第 3 节与第 5.2 节。",
      eng_paper_cta: "查看论文引擎评测 →",

      // 5. How It Works
      method_eyebrow: "核心原理",
      method_title: "长短双视界，同一套物理引擎。",
      method_lead_html:
        "在十万条动作规模下，姿态误差是局部的，而跌倒往往源于数秒前累积的朝向或步态相位漂移。发现漂移只需整段前向执行，修正漂移只需短窗口梯度——因此<strong>跨过长时域的应当是策略实际到达的状态，而非梯度</strong>。",
      idea1_title: "让状态而非梯度跨越长视界",
      idea1_sub: "长视界全库前向筛查 · 短视界解析物理梯度",
      idea1_body_html:
        "训练过程中，确定性策略定期从第 0 帧完整执行动作库，缓存失稳前实际到达的偏离状态；短闭环窗口（≤ <strong>0.48&nbsp;s</strong>）直接从这些状态分叉并共享<strong>同一套物理动力学</strong>，无需世界模型与状态转换。",
      idea2_title: "最大熵解析梯度与分布式价值网络",
      idea2_sub: "可部署机载观测 · Z₂ 左右对称加速 · Anytime EMA",
      idea2_body_html:
        "摒弃两阶段目标动作回归，直接通过重参数化将最大熵物理梯度回传至左右镜像等变（<code>Z₂</code>）策略网络，并以 <code>HL-Gauss</code> 分布式价值抑制长尾方差；块对角化线性层将对称性转化为算力节省，随时可交付高质量 EMA 权重。",
      flow_caption:
        "MimicDuo 双视界训练闭环（论文图 2）。(a) 短视界在 MotrixGrad 上闭环展开 ≤ 0.48 s 并回传伴随梯度；(b) 长视界前向筛查动作库并将失稳前真实状态写入分支池，窗口间截断梯度。",
      method_paper_hint:
        "完整数学公式、奖励与平滑终止代价及调度表（公式 1–8）详见交互式论文第 4 节与附录 A。",
      method_paper_cta: "在交互式论文中阅读方法 →",

      // 6. Core Takeaways + Convergence & Radar
      res_eyebrow: "核心结论",
      res_title: "十万级动作库评测与核心结论",
      res_lead_html:
        "所有方法均脱离各自训练引擎，统一迁入独立的 <strong>MuJoCo-Warp</strong> 仿真器，在开启肢体自碰撞接触力（<code>scON</code>）下从原始第 0 帧完整评测全部 <strong>129,514</strong> 条 BONES-SEED 动作（单张 RTX&nbsp;5090，3 随机种子）。",
      tk1_kicker: "01 · 全库收敛效率",
      tk1_title: "齐平最快世界模型速度，三随机种子达全库零失败",
      tk1_body_html:
        "单次连续训练在 <strong>83.8&nbsp;秒</strong>即达常规零失败，<strong>85&nbsp;秒</strong>与最快世界模型基线（XMimic-v6）同用时下在回报、失败数、全局误差与自接触率四项领先；至 <strong>15.3&nbsp;分钟</strong>在三大仿真评估中全部 <strong>3 种子零跌倒</strong>（回报 <code>0.9728</code>，自接触率 <code>0.29%</code>）。",
      tk2_kicker: "02 · 全局轨迹与零样本泛化",
      tk2_unit: "全局漂移降低",
      tk2_title: "更低的全局累积漂移与最强的跨库泛化能力",
      tk2_body_html:
        "基于真实刚体动力学与偏离状态分叉训练，使全局 MPJPE 降至 <strong>49.5&nbsp;mm</strong>（较 XMimic-v6 低约 30%，较 MimicNow 低约 40%）；在未见过的 40 条 LAFAN1 长动作上零样本回报达 <strong>0.83</strong>（高于所有基线 0.73），强外力推挤下平均失败仅 <strong>0.3</strong> 次（XMimic-v6 为 2.7 次）。",
      tk3_kicker: "03 · 两项通用发现",
      tk3_unit: "与自碰撞评测",
      tk3_title: "短视界物理下界与自碰撞接触力评测的必要性",
      tk3_body_html:
        "对照实验发现短窗口存在约 <strong>0.48&nbsp;s</strong> 的物理下界（需覆盖一次换脚与落地卸载的力学响应，低于此值长尾失败会停留在 27–33 条）；同时，开启真实自碰撞接触力（<code>scON</code>）能够有效区分名义误差相近的策略。",
      conv_heading: "129,514 条动作全库收敛曲线与六维综合性能雷达（开启自碰撞 scON）",
      conv_m_ret: "归一化回报 ↑",
      conv_m_fails: "失败动作数 ↓",
      conv_caption:
        "(a) 归一化回报与 (b) 失败动作数随端到端训练时间的变化曲线（对数刻度，单张 RTX 5090；† 为 RTX 6000D；空心为单种子，实心为 2–3 种子均值）。(c) 六维综合性能雷达（外圈更优，b / e / f 轴对数映射）。悬停图例、曲线点或雷达多边形可在三张图间联动高亮并查看精确数值。",
      bridge_eyebrow: "完整实验与证明尽在交互式论文",
      bridge_title: "11 组基线对比、引擎微基准、受控消融与 60 分钟长时轨迹",
      bridge_desc:
        "如需查看完整的 scON / scOFF 主表、求解器吞吐与显存测试、受控设计消融、困难长尾子集（2,446 条）、强推挤测试以及 388,542 条跨仿真器逐条配对审计，请直接阅读交互式双语论文。",
      bridge_btn_results: "打开交互式论文 →",

      // 7. Cross-Embodiment
      emb_eyebrow: "跨本体迁移",
      emb_title: "同一协同框架，迁移至不同人形本体。",
      emb_lead_html:
        "主论文以 Unitree G1 为核心（含真机后空翻验证）；同一套可微引擎与策略协同框架同样可直接迁移至全尺寸、更大质量的人形机器人 <strong>EngineAI T800</strong>。",
      tag_paper_primary: "主论文 + 真机验证",
      tag_ext_showcase: "跨本体延伸展示",
      emb_g1_specs: "29 自由度 · 30 刚体 · 身高 1.32 m",
      emb_g1_desc_html:
        "在 <strong>129,514</strong> 条 BONES-SEED 动作上单次连续训练：<strong>83.8&nbsp;秒</strong>达零失败，<strong>15.3&nbsp;分钟</strong>三随机种子全库零跌倒（<code>scON</code> 回报 <code>0.9728</code>，局部/全局 MPJPE <code>16.0 / 49.5 mm</code>），并完成真机零样本原地后空翻。",
      emb_t800_specs: "25 自由度 · 26 刚体 · 身高 1.74 m · 84.9 kg",
      emb_t800_desc_html:
        "为全尺寸双足结构重新生成固定拓扑求解器，单卡端到端训练覆盖 <strong>129,300</strong> 条重定向动作，在实时 <code>scON</code> 下无世界模型实现 <strong>99.83%</strong> 严格成功率（局部 MPJPE <code>24.5 mm</code>）。",
      emb_watch_g1: "在画廊中观看 8 条 G1 演示 ↑",
      emb_watch_t800: "在画廊中观看 9 条 T800 演示 ↑",

      // 8. Limitations (Standalone)
      lim_eyebrow: "适用边界",
      lim_title: "局限性与适用范围",
      lim1_html:
        "<strong>接触建模：</strong>训练期自碰撞采用可微胶囊间隙代价近似而非接触冲量求解，训练终止判据追踪骨盆高度与直立度（三维全朝向偏差在严格评测判据中单独统计）。",
      lim2_html:
        "<strong>固定拓扑特化：</strong>MotrixGrad 的吞吐与显存优势来自对固定刚体拓扑的深度特化，迁移到新构型机器人时需重新生成核函数并验证梯度。",
      lim3_html:
        "<strong>部署条件：</strong>策略输入包含含偏航角在内的骨盆朝向与 0.88&nbsp;s 参考前瞻；真机后空翻为定性演示，无外部定位的实时遥操作与大样本真机定量统计留待后续工作。",

      // 9. Citation (Standalone)
      cit_eyebrow: "论文引用",
      cit_title: "引用 MimicDuo",
      bibtex_label: "BibTeX",
      bibtex_copy: "复制 BibTeX",
      bibtex_copied: "已复制",

      // Footer
      footer_left: "Motphys · MimicDuo",
      footer_paper: "交互式论文 ↗",
    },
  };

  function resolveInitialLang() {
    try {
      const urlLang = new URLSearchParams(window.location.search).get("lang");
      if (urlLang === "zh" || urlLang === "en") return urlLang;
      if (urlLang === "bi") return "zh";
    } catch (_) {}
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "zh" || saved === "en") return saved;
      if (saved === "bi") return "zh";
    } catch (_) {}
    return "en";
  }

  let currentLang = resolveInitialLang();

  function t(key) {
    const pack = DICT[currentLang] || DICT.en;
    if (Object.prototype.hasOwnProperty.call(pack, key)) return pack[key];
    if (Object.prototype.hasOwnProperty.call(DICT.en, key)) return DICT.en[key];
    return key;
  }

  function applyStaticTranslations() {
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title = t("page_title");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });

    const flowImg = document.getElementById("flow-diagram-img");
    if (flowImg) {
      flowImg.src = currentLang === "zh" ? "assets/media/flow-zh.svg" : "assets/media/flow-en.svg";
    }

    document.querySelectorAll("#ctrl-lang button[data-lang]").forEach((btn) => {
      const active = btn.dataset.lang === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function setLang(lang, persist) {
    const next = lang === "zh" ? "zh" : "en";
    currentLang = next;
    if (persist !== false) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {}
    }
    applyStaticTranslations();
  }

  window.MimicI18n = {
    t,
    getLang: () => currentLang,
    setLang,
    applyStaticTranslations,
  };
})();

# Sharp 3D Web

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Sharp 3D Web** 是一个交互式 Web 应用，使用 Apple 的 [ml-sharp](https://github.com/apple/ml-sharp) 从单张图片生成 3D 高斯点云，并通过 [Mediapipe](https://mediapipe.dev/) 驱动的头部追踪实现视差效果。

[English Version](./README.md)

## 特性

- 🎨 **单图生成 3D**：使用 ml-sharp 从单张照片生成微 3D 模型
- 👁️ **眼球追踪视差**：通过摄像头实时头部追踪，实现沉浸式"透过窗户看"的效果
- 🌌 **氛围 UI**：精美的暗色玻璃拟态设计，带浮动元素
- 🎮 **交互式查看器**：基于 WebGL 的 3D 高斯点云查看器，流畅操控
- 📱 **模型管理**：浏览和切换已生成的 3D 模型

## 演示

![Sharp 3D Web 界面](./docs/screenshot.gif)

## 架构

- **前端**：React + Vite，使用原生 CSS
- **后端**：Python FastAPI 提供 ml-sharp 推理服务
- **3D 查看器**：[antimatter15/splat](https://github.com/antimatter15/splat) WebGL 查看器（已修改）
- **眼球追踪**：Mediapipe FaceLandmarker 进行头部姿态估计

## 系统要求

- **Mac with Apple Silicon**（M1/M2/M3）用于 MPS 加速，或 **CUDA GPU**
- **Python 3.10+**（ml-sharp 推荐 3.13）
- **Node.js 18+** 和 npm
- **摄像头**（用于眼球追踪功能）

## 安装

### 1. 克隆仓库

\`\`\`bash
git clone https://github.com/MindDock/sharp-3d-web.git
cd sharp-3d-web
\`\`\`

### 2. 后端设置

\`\`\`bash
cd backend

# 创建 conda 环境（推荐）
conda create -n sharp python=3.13
conda activate sharp

# 安装依赖
pip install -r requirements.txt

# 安装 ml-sharp
pip install -e ml-sharp/

# 启动后端服务器
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
\`\`\`

**注意**：ml-sharp 模型检查点（约 2.5GB）将在首次推理时自动下载。

### 3. 前端设置

\`\`\`bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
\`\`\`

在 `http://localhost:5173` 访问应用

## 使用方法

1. **允许摄像头访问**：授予摄像头权限以启用眼球追踪
2. **上传图片**：点击"选择图片"按钮并选择一张照片
3. **生成 3D**：点击"生成 3D"并等待处理
4. **探索**：移动你的头部来查看 3D 视差效果！

### 控制方式

- **头部移动**：左右/上下移动以围绕模型旋转
- **头部前后**：靠近/远离屏幕实现缩放效果
- **模型选择器**：右上角下拉菜单切换已生成的模型
- **全屏**：左下角按钮进入全屏模式

## 技术细节

### 3D 视差实现

眼球追踪系统使用 Mediapipe FaceLandmarker 检测：
- X/Y 位置（鼻尖地标点）
- Z 深度（从面部边界框宽度估算）

相机变换应用：
- 围绕场景中心的轨道旋转
- Z 轴平移用于深度
- 横向平移增强视差

### 模型生成

ml-sharp 执行单次神经网络推理生成 3D 高斯参数：
- 输入：单张 RGB 图像
- 输出：包含高斯点云数据的 PLY 文件
- 加速：MPS（Apple Silicon）或 CUDA

## 项目结构

\`\`\`
sharp-3d-web/
├── backend/
│   ├── app.py              # FastAPI 服务器
│   ├── ml-sharp/           # Apple 的 ml-sharp（子模块）
│   ├── uploads/            # 上传的图片
│   └── outputs/            # 生成的 PLY 文件
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # 主应用组件
│   │   ├── App.css         # 氛围样式
│   │   └── components/
│   │       └── EyeTracker.jsx  # Mediapipe 眼球追踪
│   └── public/
│       └── splat/          # 修改后的 splat 查看器
└── README.md
\`\`\`

## 致谢

本项目基于：

- **[ml-sharp](https://github.com/apple/ml-sharp)** by Apple Inc. - 单目视图合成模型
- **[antimatter15/splat](https://github.com/antimatter15/splat)** by Kevin Kwok - WebGL 高斯点云查看器
- **[Mediapipe](https://mediapipe.dev/)** by Google - 面部地标检测

## 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件。

本项目集成了：
- ml-sharp：Apple Inc. 专有许可证（见 [backend/ml-sharp/LICENSE](./backend/ml-sharp/LICENSE)）
- splat 查看器：MIT License（见 [THIRD_PARTY_LICENSES](./THIRD_PARTY_LICENSES)）

## 贡献

欢迎贡献！请随时提交 Pull Request。

## 引用

如果您在研究中使用 ml-sharp，请引用：

\`\`\`bibtex
@article{sharp2025,
  title={Sharp Monocular View Synthesis in Less Than a Second},
  author={Apple ML Research},
  year={2025}
}
\`\`\`

## 支持

如有问题和疑问：
- 在 [GitHub](https://github.com/MindDock/sharp-3d-web/issues) 上提交 issue
- 查看 [ml-sharp 文档](https://github.com/apple/ml-sharp)

---

由 [MindDock](https://github.com/MindDock) 用 ❤️ 制作

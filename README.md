# 贪吃蛇游戏 (Hunger Snake)

一个基于HTML5 Canvas开发的经典贪吃蛇游戏，具有现代化的科技感UI设计。

## 游戏特性

- 🎮 **经典玩法**：使用方向键或WASD控制蛇的移动
- 🔥 **科技感UI**：动态背景网格、发光效果和脉冲动画
- 💣 **炸弹系统**：每3秒出现一次炸弹，增加游戏难度
- 📊 **分数统计**：实时显示当前分数和最高分（使用localStorage持久化存储）
- ⏸️ **游戏控制**：支持开始、暂停和重置游戏
- 📱 **响应式设计**：适配不同屏幕尺寸

## 如何运行

### 本地运行

1. 克隆仓库：
   ```bash
   git clone https://github.com/ydzcowboy/hungerSnake.git
   cd hungerSnake
   ```

2. 使用HTTP服务器运行：
   ```bash
   # Python 3
   python3 -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   
   # 使用Node.js (需安装http-server)
   npx http-server -p 8000
   ```

3. 在浏览器中访问：`http://localhost:8000`

### 在线访问

游戏已部署到GitHub Pages：

[https://ydzcowboy.github.io/hungerSnake/](https://ydzcowboy.github.io/hungerSnake/)

## 游戏规则

1. 控制蛇吃红色的食物来增加分数和蛇的长度
2. 避免撞到墙壁或自己的身体
3. 避开黑色的炸弹，炸弹会在5秒后爆炸并消失
4. 每吃一个食物，游戏速度会稍微增加
5. 游戏结束后，最高分将自动保存

## 技术实现

- **HTML5 Canvas**：用于绘制游戏画面
- **JavaScript**：游戏逻辑和交互处理
- **CSS3**：现代化的科技感样式设计
- **LocalStorage**：用于保存最高分记录

## 项目结构

```
hungerSnake/
├── index.html      # 游戏主页面
├── game.js         # 游戏核心逻辑
├── style.css       # 游戏样式
└── README.md       # 项目说明文档
```

## 开发说明

游戏使用了面向对象的JavaScript设计模式，核心功能包括：

- 蛇的移动和碰撞检测
- 食物和炸弹的随机生成
- 分数计算和最高分保存
- 游戏状态管理（开始、暂停、结束）
- 键盘事件处理

## 许可证

MIT License

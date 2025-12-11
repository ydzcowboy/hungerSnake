// 游戏对象
const game = {
    canvas: document.getElementById('gameCanvas'),
    ctx: document.getElementById('gameCanvas').getContext('2d'),
    scoreElement: document.getElementById('score'),
    highScoreElement: document.getElementById('high-score'),
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    resetBtn: document.getElementById('resetBtn'),
    
    // 游戏状态
    snake: [],
    food: {},
    bomb: null,
    direction: 'right',
    nextDirection: 'right',
    score: 0,
    highScore: 0,
    gridSize: 20,
    tileCount: 20,
    gameSpeed: 150,
    gameInterval: null,
    isRunning: false,
    isPaused: false,
    bombTimer: 0,
    bombInterval: 3000, // 炸弹每3秒出现一次
    
    // 初始化游戏
    init: function() {
        // 加载最高分
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.highScoreElement.textContent = this.highScore;
        
        // 绑定事件
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 初始化蛇和食物
        this.reset();
    },
    
    // 重置游戏
    reset: function() {
        this.stop();
        this.score = 0;
        this.scoreElement.textContent = this.score;
        this.direction = 'right';
        this.nextDirection = 'right';
        this.isPaused = false;
        this.bomb = null;
        this.bombTimer = 0;
        
        // 创建初始蛇
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        
        // 生成食物
        this.generateFood();
        
        // 绘制初始画面
        this.draw();
    },
    
    // 开始游戏
    start: function() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.isPaused = false;
            this.gameInterval = setInterval(() => this.update(), this.gameSpeed);
        }
    },
    
    // 暂停游戏
    pause: function() {
        if (this.isRunning) {
            this.isPaused = !this.isPaused;
            if (this.isPaused) {
                clearInterval(this.gameInterval);
            } else {
                this.gameInterval = setInterval(() => this.update(), this.gameSpeed);
            }
        }
    },
    
    // 停止游戏
    stop: function() {
        this.isRunning = false;
        this.isPaused = false;
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
            this.gameInterval = null;
        }
    },
    
    // 处理键盘输入
    handleKeyPress: function(e) {
        const key = e.key;
        
        // 根据按键设置方向，防止反向移动
        if ((key === 'ArrowUp' || key === 'w') && this.direction !== 'down') {
            this.nextDirection = 'up';
        } else if ((key === 'ArrowDown' || key === 's') && this.direction !== 'up') {
            this.nextDirection = 'down';
        } else if ((key === 'ArrowLeft' || key === 'a') && this.direction !== 'right') {
            this.nextDirection = 'left';
        } else if ((key === 'ArrowRight' || key === 'd') && this.direction !== 'left') {
            this.nextDirection = 'right';
        } else if (key === ' ' || key === 'Spacebar') {
            e.preventDefault();
            if (this.isRunning) {
                this.pause();
            } else {
                this.start();
            }
        }
    },
    
    // 生成炸弹
    generateBomb: function() {
        if (!this.bomb) {
            let newBomb;
            let isBombValid = false;
            
            // 确保炸弹不在蛇身上或食物位置
            while (!isBombValid) {
                newBomb = {
                    x: Math.floor(Math.random() * this.tileCount),
                    y: Math.floor(Math.random() * this.tileCount),
                    timer: 5000, // 炸弹5秒后爆炸
                    flashPhase: 0
                };
                
                isBombValid = true;
                
                // 检查是否与蛇碰撞
                for (let segment of this.snake) {
                    if (newBomb.x === segment.x && newBomb.y === segment.y) {
                        isBombValid = false;
                        break;
                    }
                }
                
                // 检查是否与食物重叠
                if (isBombValid && newBomb.x === this.food.x && newBomb.y === this.food.y) {
                    isBombValid = false;
                }
            }
            
            this.bomb = newBomb;
        }
    },
    
    // 更新游戏状态
    update: function() {
        if (this.isPaused) return;
        
        // 更新炸弹计时器
        this.bombTimer += this.gameSpeed;
        if (this.bombTimer >= this.bombInterval) {
            this.generateBomb();
            this.bombTimer = 0;
        }
        
        // 更新炸弹倒计时
        if (this.bomb) {
            this.bomb.timer -= this.gameSpeed;
            this.bomb.flashPhase = (this.bomb.flashPhase + 1) % 4;
            
            // 炸弹爆炸
            if (this.bomb.timer <= 0) {
                this.bomb = null;
            }
        }
        
        // 更新方向
        this.direction = this.nextDirection;
        
        // 获取蛇头
        const head = { x: this.snake[0].x, y: this.snake[0].y };
        
        // 根据方向移动蛇头
        switch (this.direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }
        
        // 检查边界碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // 检查自身碰撞
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        // 检查炸弹碰撞
        if (this.bomb && head.x === this.bomb.x && head.y === this.bomb.y) {
            this.gameOver();
            return;
        }
        
        // 将新头部添加到蛇的开始
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = this.score;
            
            // 更新最高分
            if (this.score > this.highScore) {
                this.highScore = this.score;
                this.highScoreElement.textContent = this.highScore;
                localStorage.setItem('snakeHighScore', this.highScore);
            }
            
            // 生成新食物
            this.generateFood();
        } else {
            // 移除尾部
            this.snake.pop();
        }
        
        // 绘制游戏
        this.draw();
    },
    
    // 绘制游戏
    draw: function() {
        // 清空画布
        this.ctx.fillStyle = '#0a0a0f';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制科技感网格线
        this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.15)';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= this.tileCount; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // 绘制蛇
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            
            // 蛇头颜色 - 霓虹绿色
            if (i === 0) {
                this.ctx.fillStyle = '#00ff41';
                // 蛇头发光效果
                this.ctx.shadowColor = '#00ff41';
                this.ctx.shadowBlur = 10;
            } else {
                // 蛇身颜色渐变 - 绿色渐变
                const alpha = 1 - (i / this.snake.length) * 0.4;
                this.ctx.fillStyle = `rgba(0, 255, 65, ${alpha})`;
                this.ctx.shadowBlur = 5;
            }
            
            // 绘制蛇段
            this.ctx.fillRect(segment.x * this.gridSize, segment.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
            
            // 蛇段边框 - 亮绿色
            this.ctx.strokeStyle = '#00ff88';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(segment.x * this.gridSize, segment.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        }
        
        // 重置阴影
        this.ctx.shadowBlur = 0;
        
        // 绘制食物 - 霓虹红色
        this.ctx.fillStyle = '#ff0040';
        // 食物发光效果
        this.ctx.shadowColor = '#ff0040';
        this.ctx.shadowBlur = 15;
        this.ctx.fillRect(this.food.x * this.gridSize, this.food.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        
        // 食物边框
        this.ctx.strokeStyle = '#ff4488';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(this.food.x * this.gridSize, this.food.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        
        // 绘制炸弹
        if (this.bomb) {
            // 根据倒计时改变炸弹颜色（闪烁效果）
            const colors = [
                '#ffff00', // 黄色
                '#ffaa00', // 橙色  
                '#ff6600', // 橙红色
                '#ff0000'  // 红色
            ];
            
            const colorIndex = Math.floor((5000 - this.bomb.timer) / 1250);
            this.ctx.fillStyle = colors[Math.min(colorIndex, colors.length - 1)];
            
            // 炸弹发光效果，随时间增强
            const glowIntensity = 10 + (4 - Math.min(colorIndex, 3)) * 5;
            this.ctx.shadowColor = this.ctx.fillStyle;
            this.ctx.shadowBlur = glowIntensity;
            
            // 绘制炸弹（圆形）
            const bombX = this.bomb.x * this.gridSize + this.gridSize / 2;
            const bombY = this.bomb.y * this.gridSize + this.gridSize / 2;
            const bombRadius = (this.gridSize - 4) / 2;
            
            this.ctx.beginPath();
            this.ctx.arc(bombX, bombY, bombRadius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 炸弹引线
            this.ctx.strokeStyle = '#888888';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(bombX, bombY - bombRadius - 2);
            this.ctx.lineTo(bombX, bombY - bombRadius - 8);
            this.ctx.stroke();
            
            // 炸弹闪烁效果
            if (this.bomb.flashPhase % 2 === 0) {
                this.ctx.fillStyle = '#ffffff';
                this.ctx.beginPath();
                this.ctx.arc(bombX - 3, bombY - 3, 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
        
        // 重置阴影
        this.ctx.shadowBlur = 0;
        
        // 如果暂停，显示暂停文字
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#00ff41';
            this.ctx.font = '30px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.shadowColor = '#00ff41';
            this.ctx.shadowBlur = 10;
            this.ctx.fillText('游戏暂停', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.shadowBlur = 0;
        }
    },
    
    // 生成食物
    generateFood: function() {
        let newFood;
        let isFoodOnSnake = true;
        
        // 确保食物不在蛇身上
        while (isFoodOnSnake) {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            
            isFoodOnSnake = false;
            for (let segment of this.snake) {
                if (newFood.x === segment.x && newFood.y === segment.y) {
                    isFoodOnSnake = true;
                    break;
                }
            }
        }
        
        this.food = newFood;
    },
    
    // 游戏结束
    gameOver: function() {
        this.stop();
        
        // 显示游戏结束文字
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ff0040';
        this.ctx.font = '30px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.shadowColor = '#ff0040';
        this.ctx.shadowBlur = 15;
        this.ctx.fillText('游戏结束', this.canvas.width / 2, this.canvas.height / 2 - 30);
        
        this.ctx.fillStyle = '#00ff41';
        this.ctx.font = '20px Courier New';
        this.ctx.fillText(`最终分数: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 10);
        this.ctx.shadowBlur = 0;
    }
};

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    game.init();
});
// 贪吃蛇游戏类
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        // 从本地存储获取滑块值，然后转换为游戏速度
        const savedSliderValue = parseInt(localStorage.getItem('snakeGameSpeed')) || 200;
        this.gameSpeed = 350 - savedSliderValue;
        
        // 蛇的初始状态
        this.snake = [
            {x: 10, y: 10}
        ];
        this.dx = 0;
        this.dy = 0;
        
        // 食物
        this.food = {x: 15, y: 15};
        
        // 分数
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        
        // DOM元素
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.gameStatusElement = document.getElementById('gameStatus');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.finalScoreElement = document.getElementById('finalScore');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.speedSlider = document.getElementById('speedSlider');
        this.speedValue = document.getElementById('speedValue');
        
        this.init();
    }
    
    init() {
        this.updateDisplay();
        this.bindEvents();
        
        // 初始化速度滑块
        const savedSliderValue = parseInt(localStorage.getItem('snakeGameSpeed')) || 200;
        this.speedSlider.value = savedSliderValue;
        const speedLevel = Math.round((300 - this.gameSpeed) / 25) + 1;
        this.speedValue.textContent = '速度 ' + speedLevel;
        
        this.draw();
    }
    
    bindEvents() {
        // 按钮事件
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.resetGame());
        
        // 速度控制事件
        this.speedSlider.addEventListener('input', () => this.updateSpeed());
        
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 防止方向键滚动页面
        document.addEventListener('keydown', (e) => {
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.code)) {
                e.preventDefault();
            }
        });
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.gameRunning) {
                    this.togglePause();
                } else {
                    this.startGame();
                }
            }
            return;
        }
        
        switch(e.code) {
            case 'ArrowUp':
                if (this.dy !== 1) {
                    this.dx = 0;
                    this.dy = -1;
                }
                break;
            case 'ArrowDown':
                if (this.dy !== -1) {
                    this.dx = 0;
                    this.dy = 1;
                }
                break;
            case 'ArrowLeft':
                if (this.dx !== 1) {
                    this.dx = -1;
                    this.dy = 0;
                }
                break;
            case 'ArrowRight':
                if (this.dx !== -1) {
                    this.dx = 1;
                    this.dy = 0;
                }
                break;
            case 'Space':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            this.gameStatusElement.textContent = '游戏进行中 - 使用方向键控制';
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            
            // 如果蛇没有移动方向，设置初始方向
            if (this.dx === 0 && this.dy === 0) {
                this.dx = 1;
                this.dy = 0;
            }
            
            this.gameLoop();
        }
    }
    
    togglePause() {
        if (this.gameRunning) {
            this.gamePaused = !this.gamePaused;
            this.gameStatusElement.textContent = this.gamePaused ? '游戏已暂停 - 按空格键继续' : '游戏进行中 - 使用方向键控制';
            this.pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
            
            if (!this.gamePaused) {
                this.gameLoop();
            }
        }
    }
    
    resetGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.snake = [{x: 10, y: 10}];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        const savedSliderValue = parseInt(localStorage.getItem('snakeGameSpeed')) || 200;
        this.gameSpeed = 350 - savedSliderValue;
        this.generateFood();
        
        this.updateDisplay();
        this.gameStatusElement.textContent = '按开始游戏按钮开始';
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停';
        this.gameOverlay.classList.remove('show');
        
        // 重置速度滑块
        this.speedSlider.value = savedSliderValue;
        const speedLevel = Math.round((300 - this.gameSpeed) / 25) + 1;
        this.speedValue.textContent = '速度 ' + speedLevel;
        
        this.draw();
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        setTimeout(() => {
            this.update();
            this.draw();
            
            if (this.gameRunning && !this.gamePaused) {
                this.gameLoop();
            }
        }, this.gameSpeed);
    }
    
    update() {
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查碰撞
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }
        
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.generateFood();
            this.updateScore();
        } else {
            this.snake.pop();
        }
    }
    
    checkCollision(head) {
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 检查自身碰撞
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        
        return false;
    }
    
    generateFood() {
        do {
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y));
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制蛇
        this.ctx.fillStyle = '#4ecdc4';
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            
            // 蛇头特殊颜色
            if (i === 0) {
                this.ctx.fillStyle = '#45b7aa';
            } else {
                this.ctx.fillStyle = '#4ecdc4';
            }
            
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
            
            // 添加渐变效果
            const gradient = this.ctx.createRadialGradient(
                segment.x * this.gridSize + this.gridSize/2,
                segment.y * this.gridSize + this.gridSize/2,
                0,
                segment.x * this.gridSize + this.gridSize/2,
                segment.y * this.gridSize + this.gridSize/2,
                this.gridSize/2
            );
            
            if (i === 0) {
                gradient.addColorStop(0, '#5cd6cc');
                gradient.addColorStop(1, '#3aa89e');
            } else {
                gradient.addColorStop(0, '#6dd5cc');
                gradient.addColorStop(1, '#3d9d94');
            }
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(
                segment.x * this.gridSize + 2,
                segment.y * this.gridSize + 2,
                this.gridSize - 4,
                this.gridSize - 4
            );
        }
        
        // 绘制食物
        this.ctx.fillStyle = '#ff6b6b';
        this.ctx.fillRect(
            this.food.x * this.gridSize + 1,
            this.food.y * this.gridSize + 1,
            this.gridSize - 2,
            this.gridSize - 2
        );
        
        // 食物发光效果
        const foodGradient = this.ctx.createRadialGradient(
            this.food.x * this.gridSize + this.gridSize/2,
            this.food.y * this.gridSize + this.gridSize/2,
            0,
            this.food.x * this.gridSize + this.gridSize/2,
            this.food.y * this.gridSize + this.gridSize/2,
            this.gridSize/2
        );
        foodGradient.addColorStop(0, '#ff8a8a');
        foodGradient.addColorStop(1, '#e55555');
        
        this.ctx.fillStyle = foodGradient;
        this.ctx.fillRect(
            this.food.x * this.gridSize + 2,
            this.food.y * this.gridSize + 2,
            this.gridSize - 4,
            this.gridSize - 4
        );
        
        // 绘制网格线（可选）
        this.drawGrid();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElement.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
    }
    
    updateSpeed() {
        // 滑块值反转：滑块从左到右（50-300），对应游戏速度从慢到快（300-50）
        const sliderValue = parseInt(this.speedSlider.value);
        this.gameSpeed = 350 - sliderValue; // 反转：300->50, 50->300
        
        // 将延迟时间转换为速度等级（1-10级）
        const speedLevel = Math.round((300 - this.gameSpeed) / 25) + 1;
        this.speedValue.textContent = '速度 ' + speedLevel;
        
        // 保存滑块值到本地存储
        localStorage.setItem('snakeGameSpeed', sliderValue);
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gamePaused = false;
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停';
        
        this.gameStatusElement.textContent = '游戏结束';
        
        // 显示游戏结束遮罩
        this.finalScoreElement.textContent = this.score;
        this.gameOverlay.classList.add('show');
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElement.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.overlayTitle.textContent = '🎉 新纪录！';
            this.overlayMessage.innerHTML = `恭喜！你创造了新的最高分记录！<br>得分: <span id="finalScore">${this.score}</span>`;
        } else {
            this.overlayTitle.textContent = '游戏结束';
            this.overlayMessage.innerHTML = `你的得分: <span id="finalScore">${this.score}</span>`;
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});

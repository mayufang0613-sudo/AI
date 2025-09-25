@echo off
echo ====================================
echo     AI增强记事本应用启动脚本
echo ====================================
echo.

echo 正在检查Python环境...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到Python环境
    echo 请先安装Python 3.7或更高版本
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo Python环境检查通过
echo.

echo 正在安装依赖包...
python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo 警告: 依赖包安装失败，请手动安装
    echo 运行命令: python -m pip install Flask Flask-CORS requests
)

echo.
echo 正在启动后端服务...
cd backend
python app.py

echo.
echo 后端服务已停止
pause
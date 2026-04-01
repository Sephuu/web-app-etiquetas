@echo off
echo ==============================================
echo INICIANDO SERVIDOR LOCAL PARA PRUEBAS
echo ==============================================
echo.
echo Por seguridad, los navegadores bloquean la generacion de PDFs 
echo cuando se abre la pagina directamente desde un archivo (file://).
echo Por eso usamos este servidor temporal local.
echo.
echo No cierres esta ventana negra mientras estes usando la app.
echo Abriendo aplicacion en el navegador...
echo.
start http://localhost:8000
python -m http.server 8000

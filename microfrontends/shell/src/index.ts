import('./bootstrap').then((module) => {
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    loadingScreen.remove(); 
  }
});
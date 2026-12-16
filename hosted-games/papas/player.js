const start=document.querySelector('#start'),status=document.querySelector('#status');
start.addEventListener('click',async()=>{
  start.disabled=true;status.textContent='Loading game…';document.body.dataset.state='loading';
  try{
    const player=window.RufflePlayer.newest().createPlayer();player.id='flash-player';document.querySelector('#game').append(player);
    await player.ruffle().load({url:'game.swf',autoplay:'on',allowScriptAccess:false});
    document.body.dataset.state='playing';document.querySelector('#welcome').hidden=true;player.focus();
  }catch(error){document.querySelector('#game').replaceChildren();status.textContent='The game could not load. Try Start game again.';start.disabled=false;document.body.dataset.state='error';console.error(error)}
});

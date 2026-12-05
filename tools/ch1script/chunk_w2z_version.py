# chunk W2Z-VERSION (GGD-193 integration): v6.5.75 -> v6.5.76, once, in the 3 places the build string lives
# (title .vtag, window.FFF_BUILD, the #ver/.vtag setter). Asset cache-busters (?v=6575) stay: those assets did not change.
T = 'W2Z-VERSION'
rep('<span class="vtag" data-build="fff-v4">v6.5.75</span>', '<span class="vtag" data-build="fff-v4">v6.5.76</span>', tag=T)
rep('window.FFF_BUILD="v6575";', 'window.FFF_BUILD="v6576";', tag=T)
rep("$('#ver').textContent = 'v6.5.75'; var vtag = document.querySelector('#title .vtag'); if (vtag) vtag.textContent = 'v6.5.75';",
    "$('#ver').textContent = 'v6.5.76'; var vtag = document.querySelector('#title .vtag'); if (vtag) vtag.textContent = 'v6.5.76';", tag=T)

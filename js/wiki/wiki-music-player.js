(() => {
    'use strict';

    const script = document.currentScript;
    if (!script || document.getElementById('wiki-music-player')) return;

    const assetRoot = new URL('../../assets/', script.src);
    const tracks = [
        {
            file: 'Musica da Wiki/O-Orgulho-do-Estrategista.mp3',
            title: 'O Orgulho do Estrategista',
            artist: 'Luiz LL'
        }
    ];

    const preferenceKeys = {
        playing: 'monsterWikiMusicPlaying',
        volume: 'monsterWikiMusicVolume',
        muted: 'monsterWikiMusicMuted',
        repeat: 'monsterWikiMusicRepeat'
    };

    function readPreference(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch {
            return fallback;
        }
    }

    function savePreference(key, value) {
        try {
            localStorage.setItem(key, String(value));
        } catch {
            // O player continua funcionando mesmo se o navegador bloquear o armazenamento local.
        }
    }

    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('../../css/wiki/wiki-music-player.css', script.src).href;
    document.head.appendChild(stylesheet);

    const player = document.createElement('section');
    player.className = 'wiki-music-player';
    player.id = 'wiki-music-player';
    player.setAttribute('aria-label', 'Música de fundo da Wiki');
    player.innerHTML = `
        <button class="wiki-music-player__handle" type="button" data-collapse aria-expanded="true" aria-controls="wiki-music-player-controls" aria-label="Minimizar player">
            <span class="wiki-music-player__handle-line" aria-hidden="true"></span>
            <span data-collapse-label>Minimizar player</span>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5"/></svg>
            <span class="wiki-music-player__mini-mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        </button>

        <div class="wiki-music-player__body" id="wiki-music-player-controls">
            <div class="wiki-music-player__identity">
                <div class="wiki-music-player__mark" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span>
                </div>
                <div class="wiki-music-player__track-copy">
                    <span class="wiki-music-player__eyebrow">TRILHA DE LEITURA</span>
                    <strong class="wiki-music-player__title" data-track-title></strong>
                    <span class="wiki-music-player__artist" data-track-artist></span>
                </div>
            </div>

            <div class="wiki-music-player__timeline">
                <div class="wiki-music-player__times">
                    <span data-current-time>0:00</span>
                    <span data-duration>0:00</span>
                </div>
                <label class="wiki-music-player__sr-only" for="wiki-music-seek">Posição da música</label>
                <input class="wiki-music-player__range" id="wiki-music-seek" data-seek type="range" min="0" max="1000" value="0">
            </div>

            <div class="wiki-music-player__transport" aria-label="Controles da música">
                <button class="wiki-music-player__icon-button" type="button" data-previous aria-label="Reiniciar ou voltar faixa" title="Faixa anterior">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 6v12L8 12z"/></svg>
                </button>
                <button class="wiki-music-player__play" type="button" data-play aria-label="Tocar música" title="Tocar música">
                    <svg class="icon-play" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>
                    <svg class="icon-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM15 5h4v14h-4z"/></svg>
                </button>
                <button class="wiki-music-player__icon-button" type="button" data-next aria-label="Avançar faixa" title="Próxima faixa">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 6v12l11-6z"/></svg>
                </button>
                <button class="wiki-music-player__icon-button wiki-music-player__repeat is-active" type="button" data-repeat aria-label="Repetição ativada" aria-pressed="true" title="Repetir playlist">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg>
                </button>
            </div>

            <div class="wiki-music-player__volume-wrap">
                <button class="wiki-music-player__icon-button wiki-music-player__mute" type="button" data-mute aria-label="Silenciar som" aria-pressed="false" title="Silenciar som">
                    <svg class="icon-volume" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zM17 9a5 5 0 0 1 0 6M19 5a10 10 0 0 1 0 14"/></svg>
                    <svg class="icon-muted" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zM17 9l5 6m0-6-5 6"/></svg>
                </button>
                <label class="wiki-music-player__sr-only" for="wiki-music-volume">Volume</label>
                <input class="wiki-music-player__range wiki-music-player__volume" id="wiki-music-volume" data-volume type="range" min="0" max="1" step="0.01" value="0.35">
            </div>

            <span class="wiki-music-player__message" data-message role="status" aria-live="polite">Música ambiente da Wiki</span>
        </div>
    `;

    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    audio.src = new URL(tracks[0].file, assetRoot).href;
    const savedVolume = Number(readPreference(preferenceKeys.volume, '0.35'));
    audio.volume = Number.isFinite(savedVolume) ? Math.max(0, Math.min(1, savedVolume)) : 0.35;
    audio.muted = readPreference(preferenceKeys.muted, 'false') === 'true';
    player.appendChild(audio);
    document.body.appendChild(player);
    document.body.classList.add('has-wiki-music-player');

    const title = player.querySelector('[data-track-title]');
    const artist = player.querySelector('[data-track-artist]');
    const playButton = player.querySelector('[data-play]');
    const previousButton = player.querySelector('[data-previous]');
    const nextButton = player.querySelector('[data-next]');
    const repeatButton = player.querySelector('[data-repeat]');
    const muteButton = player.querySelector('[data-mute]');
    const collapseButton = player.querySelector('[data-collapse]');
    const collapseLabel = player.querySelector('[data-collapse-label]');
    const seek = player.querySelector('[data-seek]');
    const volume = player.querySelector('[data-volume]');
    const currentTime = player.querySelector('[data-current-time]');
    const duration = player.querySelector('[data-duration]');
    const message = player.querySelector('[data-message]');

    let trackIndex = 0;
    let repeat = readPreference(preferenceKeys.repeat, 'true') !== 'false';
    let lastAudibleVolume = audio.volume > 0 ? audio.volume : 0.35;
    let isSeeking = false;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${minutes}:${remainder}`;
    }

    function renderTrack() {
        const track = tracks[trackIndex];
        title.textContent = track.title;
        artist.textContent = track.artist;
        audio.src = new URL(track.file, assetRoot).href;
        audio.load();
        seek.value = '0';
        currentTime.textContent = '0:00';
        duration.textContent = '0:00';
    }

    function updatePlaybackState() {
        const playing = !audio.paused;
        player.classList.toggle('is-playing', playing);
        playButton.setAttribute('aria-label', playing ? 'Pausar música' : 'Tocar música');
        playButton.title = playing ? 'Pausar música' : 'Tocar música';
        message.textContent = playing ? 'Música ambiente da Wiki' : 'Toque em play para ouvir';
    }

    function updateVolumeState() {
        const muted = audio.muted || audio.volume === 0;
        player.classList.toggle('is-muted', muted);
        muteButton.setAttribute('aria-pressed', String(muted));
        muteButton.setAttribute('aria-label', muted ? 'Ativar som' : 'Silenciar som');
        muteButton.title = muted ? 'Ativar som' : 'Silenciar som';
        volume.value = String(audio.volume);
    }

    function updateCollapsedState(collapsed) {
        player.classList.toggle('is-collapsed', collapsed);
        document.body.classList.toggle('has-wiki-music-player-collapsed', collapsed);
        collapseButton.setAttribute('aria-expanded', String(!collapsed));
        collapseButton.setAttribute('aria-label', collapsed ? 'Abrir player da música' : 'Minimizar player');
        collapseLabel.textContent = collapsed ? 'Abrir player da música' : 'Minimizar player';
        player.querySelector('#wiki-music-player-controls').setAttribute('aria-hidden', String(collapsed));
    }

    async function startPlayback() {
        savePreference(preferenceKeys.playing, 'true');
        try {
            await audio.play();
            player.classList.remove('autoplay-blocked');
            updatePlaybackState();
        } catch {
            player.classList.add('autoplay-blocked');
            updatePlaybackState();
            message.textContent = 'Toque em play para iniciar a música';
        }
    }

    function moveTrack(direction) {
        trackIndex = (trackIndex + direction + tracks.length) % tracks.length;
        renderTrack();
        startPlayback();
    }

    function updateTimeline() {
        currentTime.textContent = formatTime(audio.currentTime);
        duration.textContent = formatTime(audio.duration);
        if (!isSeeking && Number.isFinite(audio.duration) && audio.duration > 0) {
            seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
        }
        seek.setAttribute('aria-valuetext', `${formatTime(audio.currentTime)} de ${formatTime(audio.duration)}`);
    }

    volume.value = String(audio.volume);
    repeatButton.classList.toggle('is-active', repeat);
    repeatButton.setAttribute('aria-pressed', String(repeat));
    repeatButton.setAttribute('aria-label', repeat ? 'Repetição ativada' : 'Repetição desativada');
    updateVolumeState();
    updateCollapsedState(false);
    renderTrack();

    collapseButton.addEventListener('click', () => {
        updateCollapsedState(!player.classList.contains('is-collapsed'));
    });

    playButton.addEventListener('click', () => {
        if (audio.paused) startPlayback();
        else {
            savePreference(preferenceKeys.playing, 'false');
            audio.pause();
        }
    });

    previousButton.addEventListener('click', () => moveTrack(-1));
    nextButton.addEventListener('click', () => moveTrack(1));

    repeatButton.addEventListener('click', () => {
        repeat = !repeat;
        savePreference(preferenceKeys.repeat, repeat);
        repeatButton.classList.toggle('is-active', repeat);
        repeatButton.setAttribute('aria-pressed', String(repeat));
        repeatButton.setAttribute('aria-label', repeat ? 'Repetição ativada' : 'Repetição desativada');
    });

    muteButton.addEventListener('click', () => {
        if (audio.muted || audio.volume === 0) {
            audio.muted = false;
            if (audio.volume === 0) {
                audio.volume = lastAudibleVolume || 0.35;
                savePreference(preferenceKeys.volume, audio.volume);
            }
            savePreference(preferenceKeys.muted, 'false');
        } else {
            lastAudibleVolume = audio.volume;
            audio.muted = true;
            savePreference(preferenceKeys.muted, 'true');
        }
        updateVolumeState();
    });

    seek.addEventListener('input', () => {
        isSeeking = true;
        if (Number.isFinite(audio.duration)) {
            const targetTime = (Number(seek.value) / 1000) * audio.duration;
            currentTime.textContent = formatTime(targetTime);
            seek.setAttribute('aria-valuetext', `${formatTime(targetTime)} de ${formatTime(audio.duration)}`);
        }
    });
    seek.addEventListener('change', () => {
        if (Number.isFinite(audio.duration)) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
        isSeeking = false;
    });

    volume.addEventListener('input', () => {
        audio.volume = Number(volume.value);
        audio.muted = false;
        if (audio.volume > 0) lastAudibleVolume = audio.volume;
        savePreference(preferenceKeys.volume, volume.value);
        savePreference(preferenceKeys.muted, 'false');
        updateVolumeState();
    });

    audio.addEventListener('timeupdate', updateTimeline);
    audio.addEventListener('loadedmetadata', updateTimeline);
    audio.addEventListener('play', updatePlaybackState);
    audio.addEventListener('pause', updatePlaybackState);
    audio.addEventListener('volumechange', updateVolumeState);
    audio.addEventListener('ended', () => {
        if (repeat || trackIndex < tracks.length - 1) {
            trackIndex = (trackIndex + 1) % tracks.length;
            renderTrack();
            startPlayback();
        } else {
            savePreference(preferenceKeys.playing, 'false');
            updatePlaybackState();
        }
    });
    audio.addEventListener('error', () => {
        message.textContent = 'Não foi possível carregar esta faixa';
    });

    window.addEventListener('pagehide', () => audio.pause(), { once: true });

    if (readPreference(preferenceKeys.playing, 'true') !== 'false') startPlayback();
    else updatePlaybackState();
})();

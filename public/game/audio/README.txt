Audio untuk Petualangan Menuju Kastil
===================================

Musik Level 1: background.mp3
Happy Adventure (Loop) oleh TinyWorlds
Sumber: https://opengameart.org/content/happy-adventure-loop
File asli: happy_adveture.mp3
Lisensi: CC0 1.0 (public domain).

Musik Level 2: level2-lanterns.mp3
Creepy Ambient Loop (versi v2) oleh epb9000
Nuansa malam: goblin synth, vibraphone, dan music box, untuk taman hantu lucu.
Sumber: https://opengameart.org/content/creepy-ambient-loop
Unduhan asli: https://opengameart.org/sites/default/files/creepyloop-v2_0.ogg
Lisensi: CC0 1.0 (public domain).
Dikonversi dari OGG ke MP3 VBR dengan FFmpeg agar lebih luas didukung HP.
Tidak dipotong dan tidak diubah nadanya; durasi sekitar 59 detik.

Musik Level 3: level3-finale.mp3
Boss Battle (loop) oleh Pro Sensory / Alex McCulloch
Nuansa petualangan terakhir dan pertarungan, untuk rute penuh mob.
Sumber: https://opengameart.org/content/boss-battle-loop
Unduhan asli: https://opengameart.org/sites/default/files/boss_battle_loop_0.mp3
Lisensi: CC0 1.0 (public domain).
File MP3 asli, disalin tanpa perubahan; durasi sekitar 102 detik.
Credit: Music by Alex McCulloch (Pro Sensory).

Musik mengikuti level, termasuk saat mencoba lagi, membaca rahasia lalu melanjutkan,
dan menyalakan kembali suara. Saat pindah level, musik lama berhenti sebelum musik
baru dimulai. Hanya musik level yang dipilih yang dimuat bersama efek suara.

Efek suara: WAV dari Juhani Junkala (SubspaceAudio)
Koleksi: The Essential Retro Video Game Sound Effects Collection [512 sounds]
Sumber: https://opengameart.org/content/512-sound-effects-8-bit-style
Lisensi: CC0 1.0 (public domain), dinyatakan juga dalam INFO.txt paket asli.

Pemetaan file (selain stomp.wav, disalin tanpa mengubah isi audio):
jump.wav       <- sfx_movement_jump1.wav
heart.wav      <- sfx_coin_double1.wav
checkpoint.wav <- sfx_sounds_powerup1.wav
fall.wav       <- sfx_sounds_falling1.wav
hit.wav        <- sfx_sounds_impact1.wav
stomp.wav      <- hit.wav, nada diturunkan menjadi 75% dan disimpan kembali sebagai WAV 44.1 kHz.
flag.wav       <- sfx_sounds_powerup4.wav
firework.wav   <- sfx_exp_short_soft1.wav
win.wav        <- sfx_sounds_fanfare1.wav

Suara injakan memakai stomp.wav agar berbeda dari benturan yang menyakiti pemain.
File ini merupakan olahan sampel impact CC0 yang sama, tanpa membuat nada sintetis.

Lisensi CC0: https://creativecommons.org/publicdomain/zero/1.0/

Mengganti audio:
Letakkan file pengganti di folder ini. Jika nama dan formatnya sama,
cukup timpa file tersebut. Jika memakai nama/format berbeda (MP3/WAV/OGG),
ubah properti file di MUSIC (nomor level 1/2/3) atau SOUNDS pada src/game/audio/gameAudio.js.
Volume masing-masing audio juga diatur di sana (0 sampai 1).
Pakai audio yang hak penggunaannya sudah kamu miliki.

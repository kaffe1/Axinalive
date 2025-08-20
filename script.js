class MyGame extends Phaser.Scene {
  constructor() {
    super();
    this.player = null;
    this.cursors = null;
    this.energy = 5;
    this.energyText = null;
    this.bullets = []; // 用普通数组管理子弹
  }

  preload() {
    this.load.image("mapImg", "./assets/map1.png");
    this.load.image("mapImgBackground", "./assets/map.png");
  }
  create() {
    //--------------Map---------------
    let img = this.textures.get("mapImg").getSourceImage();
    let canvas = this.textures.createCanvas("mapCanvas", img.width, img.height);
    let context = canvas.getContext();

    context.drawImage(img, 0, 0);
    let imageData = context.getImageData(0, 0, img.width, img.height);
    // let canvasTexture = this.add.image(0, 0, "mapCanvas").setOrigin(0, 0);
    let mapSprite = this.add.image(0, 0, "mapImgBackground").setOrigin(0, 0);
    //add walls
    const tileSize = 8; // 每个小块 20x20 像素
    this.walls = this.physics.add.staticGroup();

    for (let y = 0; y < 4000; y += tileSize) {
      for (let x = 0; x < 4000; x += tileSize) {
        // 取小块中心像素
        let px = x + tileSize / 2;
        let py = y + tileSize / 2;
        let index = (Math.floor(py) * img.width + Math.floor(px)) * 4;
        let r = imageData.data[index];
        let g = imageData.data[index + 1];
        let b = imageData.data[index + 2];

        // 判断是否是可走区域
        if ((r == 0) & (b == 0) && g == 0) {
          // #ABABAA
          // 生成墙体
          //   let wall = this.walls.create(
          //     x + tileSize / 2,
          //     y + tileSize / 2,
          //     null
          //   ); // null 表示没有纹理
          //   wall.displayWidth = tileSize;
          //   wall.displayHeight = tileSize;
          // 创建一个 Graphics 圆形
          let wall = this.add.rectangle(
            x + tileSize / 2,
            y + tileSize / 2,
            tileSize,
            tileSize, // 半径
            0x0000ff, // 颜色，可调
            0 // alpha = 0 完全透明
          );

          // 添加静态物理
          this.physics.add.existing(wall, true); // true 表示静态

          // 如果需要把 wall 加入墙体组，方便后续遍历
          this.walls.add(wall);
        }
      }
    }

    //--------------Player---------------
    const axina = [
      "👩‍⚕️",
      "👩‍🎓",
      "👩‍🏫",
      "👩‍⚖️",
      "👩‍🌾",
      "👩‍🍳",
      "👩‍🔧",
      "👩‍🏭",
      "👩‍💼",
      "👩‍🔬",
      "👩‍🚒",
      "👮‍♀️",
      "💂‍♀️",
      "🕵️‍♀️",
      "👩‍🎤",
      "👩‍✈️",
      "👩‍🚀",
      "👩‍⚖️",
      "👩‍💻",
      "👩‍🔧",
    ];
    const whichAxina = Math.floor(Math.random() * axina.length);
    this.player = this.add
      .text(30, 2700, axina[whichAxina], { fontSize: "38px" })
      .setOrigin(0.5);

    // 给它加上物理体（如果需要碰撞）
    this.physics.add.existing(this.player);
    this.player.body.setCircle(16); // 设置碰撞半径，大约匹配 emoji

    // 玩家与墙体碰撞
    this.physics.add.collider(this.player, this.walls);
    //--------------Camera---------------
    this.cameras.main.setBounds(0, 0, 4000, 4000);
    this.physics.world.setBounds(0, 0, 4000, 4000);
    this.cameras.main.startFollow(this.player);
    this.cameras.main.setDeadzone(400, 100);

    //--------------turret system---------------

    // 炮台组
    this.turrets = [];
    const turretTexts = [
      "give up",
      "no hope",
      "too weak",
      "stop trying",
      "you lose",
      "not enough",
      "never win",
      "why try",
      "no chance",
      "too late",
      "dreams fail",
      "don’t bother",
      "always lose",
      "too slow",
      "forget it",
      "waste time",
      "never good",
      "too small",
      "not worthy",
      "game over",
    ];
    // 随机生成 10 个炮台
    for (let i = 0; i < 10; i++) {
      let x = Phaser.Math.Between(100, 3900);
      let y = Phaser.Math.Between(100, 3900);

      //   let turret = this.add.rectangle(x, y, 40, 40, 0xff0000);
      let turret = this.add
        .text(x, y, "😈", { fontSize: "36px" })
        .setOrigin(0.5);
      this.turrets.push(turret);

      // 每个炮台单独定时发射
      const bulletInterval = Phaser.Math.Between(100, 2000);
      const bulletSpeed = Phaser.Math.Between(100, 300);
      const turretTextIndex = Phaser.Math.Between(0, 19);
      this.time.addEvent({
        delay: bulletInterval,
        loop: true,
        callback: () => {
          // 文字子弹
          let bulletText = this.add.text(
            turret.x,
            turret.y,
            turretTexts[turretTextIndex],
            {
              font: "16px Arial",
              fill: "#BF19E1",
            }
          );
          bulletText.setOrigin(0.5, 0.5);

          // 碰撞体
          let bulletBody = this.add.rectangle(
            turret.x,
            turret.y,
            bulletText.width,
            bulletText.height,
            0xff0000
          );
          this.physics.add.existing(bulletBody);
          bulletBody.visible = false;

          // 随机角度发射
          let angle = Phaser.Math.FloatBetween(0, Math.PI * 2); // 0-360度
          let speed = bulletSpeed;
          bulletBody.body.setVelocity(
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
          );

          // 绑定子弹寿命（飞一段时间后销毁）
          this.time.delayedCall(3000, () => {
            bulletText.destroy();
            bulletBody.destroy();
          });

          // 碰撞检测
          this.physics.add.overlap(this.player, bulletBody, (player, body) => {
            bulletText.destroy();
            body.destroy();
            this.energy -= 1;
            this.energyText.setText("Energy: " + this.energy);
            if (this.energy <= 0) {
              // 暂停玩家或游戏逻辑
              this.physics.pause();

              // 弹窗文字
              let popup = this.add
                .text(
                  this.cameras.main.scrollX + 400, // 屏幕中心 X
                  this.cameras.main.scrollY + 200, // 屏幕中心 Y
                  "Axina isn't alive",
                  {
                    font: "42px Arial",
                    fill: "#ff0000",
                    backgroundColor: "#000000bb",
                    padding: { top: 60, bottom: 160, left: 80, right: 80 },
                  }
                )
                .setOrigin(0.5);

              // 重玩按钮
              let button = this.add
                .text(
                  this.cameras.main.scrollX + 400,
                  this.cameras.main.scrollY + 240,
                  "Born Again",
                  {
                    font: "28px Arial",
                    fill: "#ffffff",
                    backgroundColor: "#55BF55",
                    padding: { x: 30, y: 10 },
                  }
                )
                .setOrigin(0.5)
                .setInteractive();

              // 点击按钮重启场景
              button.on("pointerdown", () => {
                if (this.textures.exists("mapCanvas")) {
                  this.textures.remove("mapCanvas");
                }
                this.energy = 5;
                this.scene.restart();
              });
            }
          });

          // 保存子弹
          this.bullets.push({ text: bulletText, body: bulletBody });
        },
      });
    }

    //--------------energy station system---------------
    this.energyStations = this.physics.add.group();
    let wallPositions = this.walls.getChildren().map((wall) => {
      return { x: wall.x, y: wall.y };
    });

    // 2. 从 wallPositions 里面随机挑 10 个
    let stationsPos = Phaser.Utils.Array.Shuffle(wallPositions).slice(0, 10);
    // create energy station
    const healthyFoods = [
      "🍎",
      "🍐",
      "🍊",
      "🍋",
      "🍌",
      "🍉",
      "🍇",
      "🍓",
      "🍒",
      "🥝",
      "🥑",
      "🥦",
      "🥬",
      "🥒",
      "🌽",
      "🥕",
      "🍚",

      "🍆",
      "🍅",
      "🍄",
      "🥔",
      "🥜",
      "🌰",
      "🥯",
      "🍞",
      "🫘",

      "🫐",
      "🥥",
      "🍍",
      "🥭",
      "🥗",
      "🥙",
      "🥚",
      "🫒",
      "🌶️",
      "🥖",
      "🥨",
      "🍗",
      "🍖",
      "🦐",
      "🐟",
      "🥣",
      "🥥",
      "🥐",
      "🍠",
      "🫛",
      "🥔",
      "🫚",
      "🫛",
      "🫜",
      "🥟",
      "🥬",
      "🥒",
      "🥕",
      "🥯",
      "🫑",
      "🥝",
    ];
    stationsPos.forEach((pos) => {
      //   let station = this.add.rectangle(pos.x, pos.y, 30, 30, 0x0000ff);
      const foodIndex = Math.floor(Math.random() * healthyFoods.length);
      let station = this.add
        .text(pos.x, pos.y, healthyFoods[foodIndex], { fontSize: "36px" })
        .setOrigin(0.5); // 蓝色方块
      this.physics.add.existing(station);
      station.body.setImmovable(true);
      this.energyStations.add(station);
    });

    // 2. 碰撞检测
    this.physics.add.overlap(
      this.player,
      this.energyStations,
      (player, station) => {
        this.energy += 2;
        this.energyText.setText("Energy: " + this.energy);

        // create quotes
        let quotes = [
          "happy birthday to 🎂Axina🎂",
          "It is only with the heart that one can see rightly",
          "What is essential is invisible to the eye",
          "you have to endure two or three caterpillars to become acquainted with the butterflies",
          "Stars are beautiful, because of a flower that cannot be seen",
          "那一天，我看了四十四次日落",
          "But poetry, beauty, romance, love, these are what we stay alive for",
          "心有猛虎, 细嗅蔷薇",
          "即使身处最冷的寒冬，我知道自己的内心深处，有一个不可战胜的夏天",
          "要在现实世界里，做一个理想主义者",
          "每一个不曾起舞的日子，都是对生命的一种辜负",
          "唯有热爱，才能在这污浊的世间出淤泥而不染",
          "我们终其一生，孜孜不倦",
          "我步入丛林，因为我希望活得随意",
          "这是我一声都想从事的，所以我一点不着急",
          "Life is like a box of chocolates. You never know what you're gonna get",
          "I just felt like running",
          "Hope is a good thing, maybe the best of things, and no good thing ever dies",
          "Don't go gentle into that good night",
          "Let life flows",
          "happy reborn",
        ];
        let quote = quotes[Math.floor(Math.random() * quotes.length)];

        //create popup
        let popup = this.add
          .text(player.x, player.y - 50, quote, {
            fontFamily: "Verdana, Arial, sans-serif",
            fontSize: "18px",
            color: "#fffacd", // 柔和的米黄色
            backgroundColor: "rgba(0,0,0,0.6)", // 半透明黑色背景
            padding: { x: 20, y: 10 },
            align: "center",
            wordWrap: { width: 300, useAdvancedWrap: true }, // 限制最大宽度并自动换行
          })
          .setOrigin(0.5, 1) // 居中 & 锚点在底部
          .setShadow(2, 2, "#333333", 2, true, true); // 阴影

        this.time.addEvent({
          delay: 6000,
          callback: () => popup.destroy(),
        });

        // regenerate station
        const pos = Phaser.Utils.Array.Shuffle(wallPositions).slice(0, 1)[0];
        station.destroy();
        const foodIndex = Math.floor(Math.random() * healthyFoods.length);
        let newStation = this.add
          .text(pos.x, pos.y, healthyFoods[foodIndex], { fontSize: "36px" })
          .setOrigin(0.5); // 蓝色方块
        this.physics.add.existing(newStation);
        newStation.body.setImmovable(true);
        this.energyStations.add(newStation);
      }
    );

    //--------------other system---------------

    // 能量 UI
    this.energyText = this.add.text(10, 10, "Energy: " + this.energy, {
      font: "20px Arial",
      fill: "#000000",
    });

    // 让摄像机忽略这个对象（固定在屏幕坐标）
    this.energyText.setScrollFactor(0);

    // 键盘
    this.cursors = this.input.keyboard.createCursorKeys();
    //---------摇杆---------
    // 摇杆背景 & 手柄，初始隐藏
    this.joystickBase = this.add
      .circle(0, 0, 50, 0x000000, 0.3)
      .setScrollFactor(0)
      .setVisible(false);
    this.joystickThumb = this.add
      .circle(0, 0, 25, 0xffffff, 0.6)
      .setScrollFactor(0)
      .setVisible(false);

    this.isDragging = false;
    this.joystickVector = new Phaser.Math.Vector2(0, 0);

    this.input.on("pointerdown", (pointer) => {
      // 手指触碰时显示摇杆
      this.isDragging = true;
      this.joystickBase.setPosition(pointer.x, pointer.y).setVisible(true);
      this.joystickThumb.setPosition(pointer.x, pointer.y).setVisible(true);
    });

    this.input.on("pointermove", (pointer) => {
      if (this.isDragging) {
        let dx = pointer.x - this.joystickBase.x;
        let dy = pointer.y - this.joystickBase.y;
        let dist = Math.min(50, Math.sqrt(dx * dx + dy * dy));
        let angle = Math.atan2(dy, dx);

        // 计算方向向量 [-1, 1]
        this.joystickVector.setTo(
          Math.cos(angle) * (dist / 50),
          Math.sin(angle) * (dist / 50)
        );

        // 移动手柄
        this.joystickThumb.setPosition(
          this.joystickBase.x + this.joystickVector.x * 50,
          this.joystickBase.y + this.joystickVector.y * 50
        );
      }
    });

    this.input.on("pointerup", () => {
      this.isDragging = false;
      this.joystickVector.setTo(0, 0);

      // 隐藏摇杆
      this.joystickBase.setVisible(false);
      this.joystickThumb.setVisible(false);
    });
  }

  update() {
    // 玩家移动
    let speed = 200;
    this.player.body.setVelocity(0);
    if (this.player.body) {
      this.player.body.setVelocity(
        this.joystickVector.x * speed,
        this.joystickVector.y * speed
      );
    }
    if (this.cursors.left.isDown) this.player.body.setVelocityX(-speed);
    if (this.cursors.right.isDown) this.player.body.setVelocityX(speed);
    if (this.cursors.up.isDown) this.player.body.setVelocityY(-speed);
    if (this.cursors.down.isDown) this.player.body.setVelocityY(speed);

    if (this.player.x < 10) this.player.x = 10;
    if (this.player.x > 3990) this.player.x = 3990;
    if (this.player.y < 10) this.player.y = 10;
    if (this.player.y > 3990) this.player.y = 3990;

    // 更新文字跟随物理体
    this.bullets.forEach((b, index) => {
      if (!b.body.active) {
        // 如果物理体已经被销毁，移除
        this.bullets.splice(index, 1);
      } else {
        b.text.x = b.body.x;
        b.text.y = b.body.y;
      }
    });
  }
}

const config = {
  type: Phaser.AUTO,
  width: 852,
  height: 393,
  scale: {
    mode: Phaser.Scale.FIT, // 按比例缩放，保证画布完整显示
    autoCenter: Phaser.Scale.CENTER_BOTH, // 居中
  },
  backgroundColor: "#222",
  physics: { default: "arcade" },
  scene: MyGame,
};

new Phaser.Game(config);

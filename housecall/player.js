class playerBullet extends Phaser.Physics.Arcade.Sprite
{
    constructor(scene, x, y, texture)
    {
        super(scene, x, y, texture);
        this.setActive(false);
        this.setVisible(false);
        this.scene = scene;
    }

    fire(x, y, angle, damage, velocity = 400, penetrations = 0, penetrationReduction = 0.5, fromWhat)
    {
        this.startX = x;
        this.setOrigin(0, 0);
        this.body.reset(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.setRotation(angle);
        this.damage = damage;
        this.speed = velocity;
        this.damagedList = [];
        this.penetrationsLeft = penetrations;
        this.penetrationReduction = penetrationReduction;
        this.fromWhat = fromWhat;
        
        this.scene.physics.velocityFromRotation(angle, this.speed, this.body.velocity);
       
        this.initialVelocity = this.body.velocity.x;
 
        this.body.allowGravity = false;
    }
    
    extraDistanceForRange()
    {
        return this.scene.player.x + (this.scene.player.width / 2) + (this.scene.player.width / 16) - this.startX;
    }

    update(time, delta)
    {
        super.update(time, delta);
      
        if(this.isFollowingX())
        {
          this.body.velocity.x = this.initialVelocity + this.scene.player.body.velocity.x;
          this.distance = 275 + this.extraDistanceForRange();
        }
        else
        {
            this.body.velocity.x = this.initialVelocity;
            this.distance = 275 + this.extraDistanceForRange();
        }
          
        if(this.y < 0 || this.y > this.scene.sys.game.config.height || this.x > this.startX + this.distance || this.x < this.startX - this.distance)
        {
          this.setActive(false);
          this.setVisible(false);
          this.destroy();
        }
    }
    
    isFollowingX()
    {
        if(this.scene.player.body)
        {
            return Math.abs((this.scene.cameras.main.midPoint.x - (this.scene.sys.game.config.width / 4)) - this.scene.player.x) < 1;
        }
        else
        {
            return false;
        }
    }
}
  
  function createPlayer(scene, x, y, gameManager)
  {
        scene.playerBulletsHolder = scene.physics.add.group
        ({
          classType: playerBullet,
          maxSize: 360,
          runChildUpdate: false
        });

        scene.player = new player(scene, x, scene.sys.game.config.height - 24, scene.playerBulletsHolder);
        
        scene.time.delayedCall(200, () => disableUncleanMouseActions = false);
        
        scene.player.fireMode = scene.gameManager.fireModeUpgrade;
        
        if(scene.gameManager.damageUpgrade)
        {
            scene.player.baseDamage = 1.25;
        }
        
        if(scene.gameManager.healthUpgrade)
        {
            scene.player.health = 20;
        }
        
        if(scene.gameManager.alwaysBuddha)
        {
            scene.player.buddha();
        }
  }
  
  class player extends Phaser.Physics.Arcade.Sprite
  {
    constructor(scene, x, y, playerBulletsHolder)
    {
        super(scene, x, y, "player");
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.setSize(6, 16);
        this.setActive(true);
        this.setVisible(true);
        this.flip = false;
        this.aimAngle = 0;
        this.fireRate = 750;
        this.baseFireRate = this.fireRate;
        this.doubleFire = false;
        this.doubleFireDuration = 1500;
        
        if(!scene.registry.has("lastPlayerShot")) 
        {
            scene.registry.set("lastPlayerShot", 0);
        }
        
        this.lastPlayerShot = scene.registry.get("lastPlayerShot");
        this.health = 10;
        this.setBounce(0);
        this.setCollideWorldBounds(true);
        this.scene = scene;
        this.lastPlayerBlock = 0;
        this.blockRate = 750;
        this.block = false;
        this.playerBulletsHolder = playerBulletsHolder;
        this.damagePerShot = 1;
        this.baseDamage = 1;
        this.initialDamage = this.baseDamage;
        this.fireMode = "buckshot";
        this.pistolMoveFireRate = 1500;
        this.lastPistolMove = 0;
        this.lastShellCycle = 0;
        this.canMove = true;
        this.pistolShootingFrames = [4];
        this.triplePistolShootingFrames = [4, 6, 8];
        this.quintuplePistolShootingFrames = [4, 6, 8, 10, 12];
        this.playedPistolShootingSound = false;
        this.killed = false;
        this.canShoot = true;
        
        if(!scene.registry.has("extraBlocks")) 
        {
            scene.registry.set("extraBlocks", 0);
        }
        
        this.extraBlocks = scene.registry.get("extraBlocks");
        
        this.mouseRef = scene.input;
        this.bullets = playerBulletsHolder;
        this.settings = game.scene.getScene("Settings");
        this.gameManager = game.scene.getScene("GameManager");
        
        this.changeSkin(this.gameManager.playerSkin);

        this.makeAnimations();

        this.shellEmitter = this.scene.add.particles
        (
            0, 0, 
            "shell",
            {
                angle: 
                {
                    onEmit: () => 
                    {
                        if(this.flip === true)
                        {
                            return Phaser.Math.Between(-45, 45);
                        }
                        else
                        {
                            return  Phaser.Math.Between(135, 225);
                        }
                    }
                }, 
                speed: { min: 100, max: 200 },
                gravityY: 300,
                lifespan: { min: 1000, max: 1000 },
                quantity: 1,
                scale: { start: 1, end: 1 },
                alpha: { start: 1, end: 1 },
                blendMode: "NORMAL",
                frequency: -1
            }
        );

        this.slugShellEmitter = this.scene.add.particles
        (
            0, 0, 
            "slugshell",
            {
                angle: 
                {
                    onEmit: () => 
                    {
                        if(this.flip === true)
                        {
                            return Phaser.Math.Between(-45, 45);
                        }
                        else
                        {
                            return  Phaser.Math.Between(135, 225);
                        }
                    }
                }, 
                speed: { min: 100, max: 200 },
                gravityY: 300,
                lifespan: { min: 1000, max: 1000 },
                quantity: 1,
                scale: { start: 1, end: 1 },
                alpha: { start: 1, end: 1 },
                blendMode: "NORMAL",
                frequency: -1
            }
        );

        this.birdShotShellEmitter = this.scene.add.particles
        (
            0, 0, 
            "birdshotshell",
            {
                angle: 
                {
                    onEmit: () => 
                    {
                        if(this.flip === true)
                        {
                            return Phaser.Math.Between(-45, 45);
                        }
                        else
                        {
                            return  Phaser.Math.Between(135, 225);
                        }
                    }
                }, 
                speed: { min: 100, max: 200 },
                gravityY: 300,
                lifespan: { min: 1000, max: 1000 },
                quantity: 1,
                scale: { start: 1, end: 1 },
                alpha: { start: 1, end: 1 },
                blendMode: "NORMAL",
                frequency: -1
            }
        );

        this.numfourbuckShotShellEmitter = this.scene.add.particles
        (
            0, 0, 
            "numfourbuckshotshell",
            {
                angle: 
                {
                    onEmit: () => 
                    {
                        if(this.flip === true)
                        {
                            return Phaser.Math.Between(-45, 45);
                        }
                        else
                        {
                            return  Phaser.Math.Between(135, 225);
                        }
                    }
                }, 
                speed: { min: 100, max: 200 },
                gravityY: 300,
                lifespan: { min: 1000, max: 1000 },
                quantity: 1,
                scale: { start: 1, end: 1 },
                alpha: { start: 1, end: 1 },
                blendMode: "NORMAL",
                frequency: -1
            }
        );

        this.shotgunEmitters  = 
        {
            "red": this.shellEmitter,
            "green": this.slugShellEmitter,
            "blue": this.birdShotShellEmitter,
            "black": this.numfourbuckShotShellEmitter
            
        }

        this.orbDestory = this.scene.add.particles
        (
            0, 0, 
            "bulletcult",
            {
                angle: 
                {
                    onEmit: () => 
                    {
                        if(this.flip === true)
                        {
                            return Phaser.Math.Between(135, 225);
                        }
                        else
                        {
                            return Phaser.Math.Between(-45, 45);
                        }
                    }
                }, 
                speed: { min: 200, max: 200 },
                gravityY: 0,
                lifespan: { min: 1000, max: 1000 },
                quantity: 4,
                scale: { start: 1, end: 1 },
                alpha: { start: 1, end: 0 },
                blendMode: "NORMAL",
                frequency: -1
            }
        );

        this.pistolCasing = this.scene.add.particles
        (
            0, 0, 
            "pistolcasing",
            {
                angle: 
                {
                    onEmit: () => 
                    {
                        if(this.flip === true)
                        {
                            return Phaser.Math.Between(-20, -45);
                        }
                        else
                        {
                            return  Phaser.Math.Between(200, 225);
                        }
                    }
                }, 
                speed: { min: 100, max: 200 },
                gravityY: 300,
                lifespan: { min: 1000, max: 1000 },
                quantity: 1,
                scale: { start: 1, end: 1 },
                alpha: { start: 1, end: 1 },
                blendMode: "NORMAL",
                frequency: -1
            }
        );

        this.on(Phaser.GameObjects.Events.DESTROY, () => 
        {
            if(this.doubleFireTimer)
            {
                this.doubleFireTimer.remove();
            }
        });
        
        this.scene.anims.get("pump").frameRate = 6;
        
        this.pistolFrameUpdate = (anim, frame) => 
        {
            let animation = anim.key;
            let shootingFrames;

            if(animation === "pistolmove")
            {
                shootingFrames = this.pistolShootingFrames;
            }
            else if(animation === "triplepistol")
            {
                shootingFrames = this.triplePistolShootingFrames;
            }
            else if (animation === "quintuplepistol")
            {
                shootingFrames = this.quintuplePistolShootingFrames;
            }
            else
            {
                return;
            }
            
            if(this.anims.isPlaying && this.anims.currentAnim.key === animation && shootingFrames.includes(frame.index) && !this.playedPistolShootingSound) 
            {
                this.playedPistolShootingSound = true;
                this.isShootingPistol = true;
                this.scene.sound.play("pistolsound");

                const bullet = this.bullets.get(this.x, this.y, "slug");

                if(bullet)
                {
                    let pistolDamage = 7;


                    if(this.gameManager.pistolUpgrade)
                    {
                        pistolDamage = 14;
                    }
                    
                    if(this.gameManager.mousePistolUpgrade)
                    {
                        if(this.flip === false)
                        {
                          bullet.fire(this.x + 8, this.y - 2, this.aimAngle, pistolDamage, 400, 0, 0.5, "pistol");
                        }
                        else
                        {
                          bullet.fire(this.x - 8, this.y - 1, this.aimAngle, pistolDamage, 400, 0, 0.5, "pistol");
                        }
                    }
                    else
                    {
                        if(this.flip === false)
                        {
                          bullet.fire(this.x + 8, this.y - 2, Phaser.Math.DegToRad(0), pistolDamage, 400, 0, 0.5, "pistol");
                        }
                        else
                        {
                          bullet.fire(this.x - 8, this.y - 1, Phaser.Math.DegToRad(180), pistolDamage, 400, 0, 0.5, "pistol");
                        }
                    }
                    
                    this.pistolCasing.emitParticleAt(this.x, this.y);
                }  
            }
            else if(this.anims.isPlaying && anim.key === animation && !shootingFrames.includes(frame.index) && this.playedPistolShootingSound) 
            {
                this.playedPistolShootingSound = false;
                this.isShootingPistol = false;
            }
        };
        
        this.on(Phaser.Animations.Events.ANIMATION_UPDATE, this.pistolFrameUpdate, this);

        this.on(Phaser.GameObjects.Events.DESTROY, () => 
        {
            this.off(Phaser.Animations.Events.ANIMATION_UPDATE, this.pistolFrameUpdate, this);
        }, this);
    }
    
    changeSkin(skin)
    {
        this.currentTexture = skin;
        this.setTexture(this.currentTexture);
        this.makeAnimations();
    }
    
    makeAnimations()
    {
        if(this.scene.anims.exists("pump")) 
        {
            this.scene.anims.remove("pump");
        }
        if(this.scene.anims.exists("block")) 
        {
            this.scene.anims.remove("block");
        }
        if(this.scene.anims.exists("pistolmove")) 
        {
            this.scene.anims.remove("pistolmove");
        }
        if(this.scene.anims.exists("triplepistol")) 
        {
            this.scene.anims.remove("triplepistol");
        }
        if(this.scene.anims.exists("quintuplepistol")) 
        {
            this.scene.anims.remove("quintuplepistol");
        }

        if(!this.scene.anims.get("pump"))
        {
            this.scene.anims.create
            ({
                key: "pump",
                frames: this.scene.anims.generateFrameNumbers(this.currentTexture, { start: 1, end: 0 }),
                frameRate: 6,
                repeat: 0
            });
        }
        
        if(!this.scene.anims.get("block"))
        {
            this.scene.anims.create
            ({
                key: "block",
                frames: [
                            { key: this.currentTexture, frame: 2 },
                            { key: this.currentTexture, frame: 0 }
                        ],
                frameRate: 2,
                repeat: 0
            });
        }
        
        if(!this.scene.anims.get("pistolmove"))
        {
            this.scene.anims.create
            ({
                key: "pistolmove",
                frames: [
                            { key: this.currentTexture, frame: 5 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 5 },
                            { key: this.currentTexture, frame: 0 }
                        ],
                frameRate: 7,
                repeat: 0
            });
        }
        
        if(!this.scene.anims.get("triplepistol"))
        {
            this.scene.anims.create
            ({
                key: "triplepistol",
                frames: [
                            { key: this.currentTexture, frame: 5 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 5 },
                            { key: this.currentTexture, frame: 0 }
                        ],
                frameRate: 7,
                repeat: 0
            });
        }
        
        if(!this.scene.anims.get("quintuplepistol"))
        {
            this.scene.anims.create
            ({
                key: "quintuplepistol",
                frames: [
                            { key: this.currentTexture, frame: 5 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 4 },
                            { key: this.currentTexture, frame: 3 },
                            { key: this.currentTexture, frame: 5 },
                            { key: this.currentTexture, frame: 0 }
                        ],
                frameRate: 7,
                repeat: 0
            });
        }
    }

    update(time, delta)
    {
        super.update(time, delta);
        
        this.scene.input.activePointer.updateWorldPoint(this.scene.cameras.main);
        this.checkFlip(this.scene.input.activePointer);
        this.updateAimAngle(this.scene.input.activePointer);
        this.checkBlock(time);
        this.checkMovement(); 
        this.checkFireMode(time);
        this.checkShooting(time);
        this.checkPistolMove(time);
    }
    
    kill()
    {
        this.killed = true;
        this.scene.registry.set("extraBlocks", 0);
        this.gameManager.score = 0;
        const HUD = this.scene.HUD;
        HUD.updateScore(); 
        resetCrosshairIfDifferent();
        this.setActive(false);
        this.disableBody(true, false);
    }
    
    checkPistolMove(time)
    {
        if(this.resetPistolTime)
        {
            this.resetPistolTime = false;
            this.lastPistolMove = 0;
        }
        
        if(this.gameManager.triplePistolUpgrade)
        {
            this.pistolMoveFireRate = 2071;
        }
        else if(this.gameManager.quintuplePistolUpgrade)
        {
            this.pistolMoveFireRate = 2643;
        }
        else
        {
            this.pistolMoveFireRate = 1500;
        }
            
        if(this.gameActionActive("usePistol") && time > this.lastPistolMove + this.pistolMoveFireRate && this.settings.displayedSettings === false)
        {
            this.lastPistolMove = time;
            
            if(this.gameManager.triplePistolUpgrade)
            {
                this.shootPistol(time, "triplepistol");
            }
            else if(this.gameManager.quintuplePistolUpgrade)
            {
                this.shootPistol(time, "quintuplepistol");
            }
            else
            {
                this.shootPistol(time, "pistolmove");
            }
        }
    }
    
    shootPistol(time, animation)
    {
        this.play(animation, true);
        this.playedPistolShootingSound = false;
    }
    
    checkFireMode(time)
    {
                         
        if(this.gameManager.multiAmmoUpgrade)
        {
            if(time > this.lastShellCycle + 50)
            {
                let randomShell = Math.floor(Math.random() * (5 - 1 + 1)) + 1;
                
                switch(randomShell)
                {
                    case 1:
                        this.fireMode = "buckshot";
                        break;
                        
                    case 2:
                        this.fireMode = "slug";
                        break;
                        
                    case 3:
                        this.fireMode = "birdshot";
                        break;
                        
                    case 4:
                        this.fireMode = "000buckshot";
                        break;
                        
                    case 5:
                        this.fireMode = "numfourbuckshot";
                        break;
                }
                
                this.lastShellCycle = time;
            }
        }  
    }
    
    checkShooting(time)
    {
        if(this.resetShootTime)
        {
            this.resetShootTime = false;
            //this.lastPlayerShot = 0;    
        }

        if(this.gameActionActive("useShotgun") && time > this.lastPlayerShot + this.fireRate && this.settings.displayedSettings === false && this.canShoot === true)
        {
            this.mouseRef.mouse.disableContextMenu();

            this.shoot(time);
            this.lastPlayerShot = time;
            this.play("pump", false);
            this.isShootingPistol = false;
            //this.scene.registry.set("lastPlayerShot", time);
        }
    }
    
    shoot()
    {
        const fireConfig = this.gameManager.fireModeConfig[this.fireMode];
        
        let offset = -(fireConfig.spread / 2);

        for (let i = 0; i < fireConfig.pelletCount; i++)
        {
            const pelletType = this.doubleFire ? fireConfig.doublePelletType : fireConfig.normalPelletType;
            
            const bullet = this.bullets.get(this.x, this.y, pelletType);

            if(bullet)
            {
                let currentPenetrations = fireConfig.penetrations;
                
                if(this.gameManager.highVelocityUpgrade)
                {
                    currentPenetrations += 1;
                }
                
                let currentPenetrationReduction = fireConfig.penetrationReduction;
                
                this.damagePerShot = this.baseDamage * fireConfig.damage;
                
                if(this.flip === false)
                {
                  bullet.fire(this.x + 8, this.y - 2, this.aimAngle + Phaser.Math.DegToRad(offset), this.damagePerShot, fireConfig.pelletVelocity, currentPenetrations, currentPenetrationReduction, this.doubleFire ? "doubleFire" : "shotgun");
                }
                else
                {
                  bullet.fire(this.x - 8, this.y - 1, this.aimAngle + Phaser.Math.DegToRad(offset), this.damagePerShot, fireConfig.pelletVelocity, currentPenetrations, currentPenetrationReduction, this.doubleFire ? "doubleFire" : "shotgun");
                }

                offset += fireConfig.spreadIncrement;
            }
        }
        
        if(!this.firedFirstShot)
        {
            this.scene.sound.play(fireConfig.sound);
            this.firedFirstShot = true;
        }
        else
        {
            canPlayAudio(this.scene) && this.scene.sound.play(fireConfig.sound);
        }
        
        this.shotgunEmitters[fireConfig.shellEmitter].emitParticleAt(this.x, this.y);
    }
    
    gameActionActive(keyName)
    {
        return this.gameManager.isActionActive(keyName);
    }
    
    checkMovement()
    {
        if(this.canMove)
        {
            if(this.gameActionActive("walkLeft") && this.gameActionActive("walkRight") && this.settings.displayedSettings === false)
            {
                if(this.gameManager.timeActionWasActive("walkLeft") > this.gameManager.timeActionWasActive("walkRight"))
                {
                    this.setVelocityX(-120);
                }
                else
                {
                    this.setVelocityX(120);
                }
            }
            else if(this.gameActionActive("walkLeft") && this.settings.displayedSettings === false)
            {
                this.setVelocityX(-120);
            }
            else if(this.gameActionActive("walkRight") && this.settings.displayedSettings === false)
            {
                this.setVelocityX(120);
            }
            else
            {
                this.setVelocityX(0);
            }

            if(this.gameActionActive("jump") && this.body.touching.down && this.settings.displayedSettings === false)
            {
                this.setVelocityY(-120);
            }
        }
    }
    
    defenceParticles()
    {
        if(this.flip === false)
        {
            this.orbDestory.emitParticleAt(this.x + 6, this.y);
        }
        else
        {
            this.orbDestory.emitParticleAt(this.x - 6, this.y);
        }
    }
    
    checkBlock(time)
    {
        const inputActive = this.gameActionActive("block");
        const passedCooldown = time > this.lastPlayerBlock + this.blockRate;
        const isFreshPress = inputActive && !this.blockInputHeld;
        
        if(inputActive && (passedCooldown || (this.successfulBlock && isFreshPress) || (this.successfulKill)) && this.settings.displayedSettings === false)
        {
            this.lastPlayerBlock = time;
            if(!passedCooldown)
            {
                if(this.successfulBlock && this.successfulKill)
                {
                    this.successfulKill = false;
                }
                else
                {
                    this.successfulKill = false;
                    this.successfulBlock = false;
                }
            }
            else
            {
                this.successfulKill = false;
                this.successfulBlock = false;
            }
            this.setFrame(2);
            this.play("block", false);
            this.block = true;
            this.isShootingPistol = false;
        }
        
        this.blockInputHeld = inputActive;
        
        let xOffset;
        
        if(this.frame.name === "2" || this.frame.name === 2)
        {
            this.block = true;
            this.setSize(8, 16);
            if(this.flip === false)
            {
                xOffset = 6;
            }
            else
            {
                xOffset = 3;
            }
            
            this.body.setOffset(xOffset, 0);
            
            if(!this.playedCrosshairAnimation)
            {
                this.playedCrosshairAnimation = true;
                
                if(game.scene.getScene("Crosshair"))
                {
                    game.scene.getScene("Crosshair").rotateCrosshairLeft();
                }
            }
        }
        else
        {
            this.block = false;
            this.setSize(6, 16);
            if(this.flip === false)
            {
                xOffset = 3;
            }
            else
            {
                xOffset = 8;
            }
            
            if(this.playedCrosshairAnimation)
            {
                this.playedCrosshairAnimation = false;
                
                if(game.scene.getScene("Crosshair"))
                {
                    game.scene.getScene("Crosshair").rotateCrosshairRight();
                }
            }
            
            this.body.setOffset(xOffset, 0);
        }
    }

    checkFlip(pointer)
    {
        if(pointer.worldX < this.getCenter().x)
        {
            this.setFlipX(true);
            this.flip = true;
        }
        else
        {
            this.setFlipX(false);
            this.flip = false;
        }
    }

    updateAimAngle(pointer)
    {
        if(this.flip === false)
        {
            this.aimAngle = Phaser.Math.Angle.Between
            (
                this.x + 8, this.y - 2,
                pointer.worldX,
                pointer.worldY
            );
        }
        else
        {
            this.aimAngle = Phaser.Math.Angle.Between
            (
                this.x - 8, this.y - 1,
                pointer.worldX,
                pointer.worldY
            );
        }
    }
    
    activateDoubleFire()
    {
        this.doubleFire = true;
        
        if(this.doubleFire === true)
        {
            this.fireRate = 325;
            this.scene.anims.get("pump").frameRate = 12;
        }
        
        if(this.doubleFireTimer)
        {
            this.doubleFireTimer.remove();
        }
        
        this.doubleFireTimer = this.scene.time.delayedCall(this.doubleFireDuration, () => 
        {
            this.doubleFire = false;
            this.fireRate = this.baseFireRate;
            this.scene.anims.get("pump").frameRate = 6;
        });
    }
    
    buddha()
    {
        this.health = Number.MAX_SAFE_INTEGER;
    }
}


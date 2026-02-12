// Toque de Carinho - Projeto de animação interativa delicada

// Sistema de estado global obrigatório
let mode = "normal";
let canvas;
let ctx;
let animation;

// Função resizeCanvas definitiva com DPR
function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
}

// Função handleInteraction unificada
function handleInteraction(e) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    animation.checkHeartClick(x, y);
}

// Função init simplificada
function init() {
    // Selecionar canvas e criar contexto
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
    
    // Configurar resize
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // Iniciar animação
    animation = new HeartAnimation();
    
    // Registrar eventos do canvas
    canvas.addEventListener("click", handleInteraction);
    canvas.addEventListener("touchstart", handleInteraction, { passive: true });
}

class HeartAnimation {
    constructor() {
        this.hearts = [];
        this.effects = [];
        
        // Contador secreto de interações
        this.secretInteractionCount = 0;
        this.giantHeart = null;
        this.textOpacity = 0;
        this.isDissolving = false;
        this.dissolveParticles = [];
        
        // Paleta de cores para os corações
        this.heartColors = ['#ff8ecf', '#ff6bb5', '#ffa3d7', '#ffb7e8'];
        
        this.createHearts();
        this.animate();
    }
    
    
    createHearts() {
        // Criar entre 12 e 18 corações
        const heartCount = Math.floor(Math.random() * 7) + 12;
        
        for (let i = 0; i < heartCount; i++) {
            this.hearts.push(this.createHeart());
        }
    }
    
    createHeart(x = null, y = null, size = null, isMini = false) {
        return {
            x: x !== null ? x : Math.random() * canvas.clientWidth,
            y: y !== null ? y : Math.random() * canvas.clientHeight,
            size: size !== null ? size : (isMini ? 8 : 20 + Math.random() * 15),
            color: this.heartColors[Math.floor(Math.random() * this.heartColors.length)],
            speedY: isMini ? 0 : 0.3 + Math.random() * 0.5,
            speedX: isMini ? 0 : (Math.random() - 0.5) * 0.5,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.02,
            opacity: 1,
            scale: 1,
            isMini: isMini,
            lifeTime: isMini ? 600 : Infinity,
            birthTime: Date.now(),
            targetX: null,
            targetY: null,
            isMovingToCenter: false
        };
    }
    
    drawHeart(x, y, size, color, opacity = 1, rotation = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.beginPath();
        
        // Desenhar coração usando curvas bezier
        const width = size;
        const height = size;
        
        ctx.moveTo(0, height / 4);
        ctx.bezierCurveTo(
            -width / 2, -height / 4,
            -width, height / 4,
            0, height
        );
        ctx.bezierCurveTo(
            width, height / 4,
            width / 2, -height / 4,
            0, height / 4
        );
        
        ctx.fill();
        ctx.restore();
    }
    
    updateHearts() {
        this.hearts.forEach((heart, index) => {
            if (heart.isMini) {
                // Atualizar mini corações (partículas)
                const age = Date.now() - heart.birthTime;
                if (age > heart.lifeTime) {
                    this.hearts.splice(index, 1);
                    return;
                }
                
                // Fade out e scale down
                heart.opacity = Math.max(0, 1 - (age / heart.lifeTime));
                heart.scale = Math.max(0.1, 1 - (age / heart.lifeTime));
                
                // Movimento radial
                heart.x += heart.speedX;
                heart.y += heart.speedY;
            } else {
                // Fade suave durante modo secreto
                if (heart.isFading) {
                    heart.opacity = Math.max(0, heart.opacity - 0.02);
                    if (heart.opacity <= 0) {
                        this.hearts.splice(index, 1);
                        return;
                    }
                }
                
                // Movimento normal dos corações grandes
                // Sistema de modo especial (10 toques) removido
                
                // Movimento normal de flutuação
                heart.y -= heart.speedY;
                heart.x += Math.sin(Date.now() * 0.001 + index) * heart.speedX;
                heart.rotation += heart.rotationSpeed;
                
                // Reposicionar coração que saiu da tela
                if (heart.y < -50) {
                    heart.y = canvas.clientHeight + 50;
                    heart.x = Math.random() * canvas.clientWidth;
                }
                
                // Manter dentro dos limites horizontais
                if (heart.x < -50) heart.x = canvas.clientWidth + 50;
                if (heart.x > canvas.clientWidth + 50) heart.x = -50;
            }
        });
    }
    
    updateEffects() {
        this.effects = this.effects.filter(effect => {
            const age = Date.now() - effect.birthTime;
            
            if (effect.type === 'glow') {
                effect.opacity = Math.max(0, 1 - (age / 600));
                effect.radius = 20 + (age / 10);
                return age < 600;
            } else if (effect.type === 'wave') {
                effect.opacity = Math.max(0, 0.3 - (age / 2000));
                effect.radius = 10 + (age / 5);
                return age < 2000;
            }
            
            return false;
        });
    }
    
    drawEffects() {
        this.effects.forEach(effect => {
            ctx.save();
            ctx.globalAlpha = effect.opacity;
            
            if (effect.type === 'glow') {
                // Brilho circular suave
                const gradient = ctx.createRadialGradient(
                    effect.x, effect.y, 0,
                    effect.x, effect.y, effect.radius
                );
                gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
                gradient.addColorStop(0.5, 'rgba(255, 182, 232, 0.4)');
                gradient.addColorStop(1, 'rgba(255, 182, 232, 0)');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                ctx.fill();
            } else if (effect.type === 'wave') {
                // Onda translúcida
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
                ctx.stroke();
            }
            
            ctx.restore();
        });
    }
    
    checkHeartClick(x, y) {
        // Apenas permitir interações em modo normal
        if (mode !== "normal") return false;
        
        for (let i = this.hearts.length - 1; i >= 0; i--) {
            const heart = this.hearts[i];
            if (!heart.isMini) {
                const distance = Math.sqrt(
                    Math.pow(x - heart.x, 2) + Math.pow(y - heart.y, 2)
                );
                
                if (distance < heart.size * heart.scale) {
                    this.explodeHeart(heart, i);
                    this.updateSecretInteractionCount();
                    return true;
                }
            }
        }
        return false;
    }
    
    explodeHeart(heart, index) {
        // Criar efeito de explosão
        this.createExplosionEffects(heart.x, heart.y);
        
        // Criar 8 mini corações
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const speed = 2 + Math.random() * 2;
            const miniHeart = this.createHeart(
                heart.x, heart.y, 
                8, true
            );
            
            miniHeart.speedX = Math.cos(angle) * speed;
            miniHeart.speedY = Math.sin(angle) * speed;
            miniHeart.color = heart.color;
            
            this.hearts.push(miniHeart);
        }
        
        // Remover coração original
        this.hearts.splice(index, 1);
        
        // Criar novo coração para manter a quantidade
        setTimeout(() => {
            if (this.hearts.length < 12) {
                this.hearts.push(this.createHeart());
            }
        }, 1000);
    }
    
    createExplosionEffects(x, y) {
        // Efeito de brilho
        this.effects.push({
            type: 'glow',
            x: x,
            y: y,
            radius: 20,
            opacity: 1,
            birthTime: Date.now()
        });
        
        // Efeito de onda
        this.effects.push({
            type: 'wave',
            x: x,
            y: y,
            radius: 10,
            opacity: 0.3,
            birthTime: Date.now()
        });
    }
    
    updateSecretInteractionCount() {
        this.secretInteractionCount++;
        
        // Ativar modo final com 20 interações
        if (this.secretInteractionCount >= 20 && mode === "normal") {
            mode = "final";
            this.secretInteractionCount = 0; // Resetar contador
            this.activateFinalMode();
        }
    }
    
    activateFinalMode() {
        // Iniciar fade suave dos corações
        this.hearts.forEach(heart => {
            if (!heart.isMini) {
                heart.isFading = true;
            }
        });
        
        // Criar coração gigante após fade
        setTimeout(() => {
            this.createGiantHeart();
        }, 1000);
    }
    
    createGiantHeart() {
        // Limpar corações restantes
        this.hearts = [];
        this.effects = [];
        
        // Centralização correta com size * 0.4
        const centerX = canvas.clientWidth / 2;
        const centerY = canvas.clientHeight / 2;
        const size = Math.min(canvas.clientWidth, canvas.clientHeight) * 0.4;
        
        this.giantHeart = {
            x: centerX,
            y: centerY,
            size: size,
            scale: 0,
            targetScale: 1,
            color: '#ff8ecf',
            glowIntensity: 0,
            glowDirection: 1,
            birthTime: Date.now()
        };
        
        // Iniciar animação de texto após o coração crescer
        setTimeout(() => {
            this.showText();
        }, 1500);
        
        // Iniciar dissolução após 4 segundos
        setTimeout(() => {
            this.startDissolution();
        }, 4000);
    }
    
    showText() {
        // Animar fade-in do texto
        const fadeInDuration = 1000;
        const startTime = Date.now();
        
        const animateText = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / fadeInDuration, 1);
            
            this.textOpacity = progress;
            
            if (progress < 1) {
                requestAnimationFrame(animateText);
            }
        };
        
        animateText();
    }
    
    startDissolution() {
        this.isDissolving = true;
        
        // Criar partículas de dissolução
        const particleCount = 30;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = Math.random() * this.giantHeart.size / 2;
            
            this.dissolveParticles.push({
                x: this.giantHeart.x + Math.cos(angle) * distance,
                y: this.giantHeart.y + Math.sin(angle) * distance,
                size: 5 + Math.random() * 10,
                color: this.heartColors[Math.floor(Math.random() * this.heartColors.length)],
                speedX: (Math.random() - 0.5) * 3,
                speedY: -Math.random() * 3 - 1,
                opacity: 1,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.1,
                birthTime: Date.now(),
                lifeTime: 2000 + Math.random() * 1000
            });
        }
        
        // Reiniciar animação original após dissolução
        setTimeout(() => {
            this.resetAnimation();
        }, 3000);
    }
    
    resetAnimation() {
        // Resetar todas as variáveis
        mode = "normal";
        this.giantHeart = null;
        this.textOpacity = 0;
        this.isDissolving = false;
        this.dissolveParticles = [];
        this.secretInteractionCount = 0;
        
        // Recriar corações normais
        this.createHearts();
    }
    
    updateGiantHeart() {
        if (!this.giantHeart) return;
        
        // Animar crescimento
        if (this.giantHeart.scale < this.giantHeart.targetScale) {
            this.giantHeart.scale += 0.02;
        }
        
        // Animar glow pulsante
        this.giantHeart.glowIntensity += 0.02 * this.giantHeart.glowDirection;
        if (this.giantHeart.glowIntensity >= 1) {
            this.giantHeart.glowDirection = -1;
        } else if (this.giantHeart.glowIntensity <= 0.3) {
            this.giantHeart.glowDirection = 1;
        }
    }
    
    updateDissolveParticles() {
        this.dissolveParticles = this.dissolveParticles.filter(particle => {
            const age = Date.now() - particle.birthTime;
            
            if (age > particle.lifeTime) {
                return false;
            }
            
            // Atualizar posição
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.speedY += 0.1; // Gravidade
            particle.rotation += particle.rotationSpeed;
            
            // Fade out
            particle.opacity = Math.max(0, 1 - (age / particle.lifeTime));
            
            return true;
        });
    }
    
    drawGiantHeart() {
        if (!this.giantHeart) return;
        
        ctx.save();
        
        // Desenhar glow pulsante
        if (this.giantHeart.glowIntensity > 0) {
            const glowSize = this.giantHeart.size * this.giantHeart.scale * 1.2;
            const gradient = ctx.createRadialGradient(
                this.giantHeart.x, this.giantHeart.y, 0,
                this.giantHeart.x, this.giantHeart.y, glowSize
            );
            gradient.addColorStop(0, `rgba(255, 255, 255, ${this.giantHeart.glowIntensity * 0.3})`);
            gradient.addColorStop(0.5, `rgba(255, 142, 207, ${this.giantHeart.glowIntensity * 0.2})`);
            gradient.addColorStop(1, 'rgba(255, 142, 207, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(this.giantHeart.x, this.giantHeart.y, glowSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Desenhar coração gigante com scale correto
        ctx.save();
        ctx.translate(this.giantHeart.x, this.giantHeart.y);
        ctx.scale(this.giantHeart.scale, this.giantHeart.scale);
        this.drawHeart(0, 0, this.giantHeart.size, this.giantHeart.color, this.isDissolving ? 0.3 : 1, 0);
        ctx.restore();
        
        // Desenhar texto
        if (this.textOpacity > 0 && !this.isDissolving) {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.textOpacity})`;
            ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('te amo', this.giantHeart.x, this.giantHeart.y);
        }
        
        ctx.restore();
    }
    
    drawDissolveParticles() {
        this.dissolveParticles.forEach(particle => {
            this.drawHeart(
                particle.x,
                particle.y,
                particle.size,
                particle.color,
                particle.opacity,
                particle.rotation
            );
        });
    }
    
    animate() {
        // Limpar canvas
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
        
        // Atualizar e desenhar efeitos
        this.updateEffects();
        this.drawEffects();
        
        // Atualizar componentes do modo final
        if (mode === "final") {
            this.updateGiantHeart();
            this.updateDissolveParticles();
        }
        
        // Atualizar e desenhar corações
        this.updateHearts();
        this.hearts.forEach(heart => {
            this.drawHeart(
                heart.x, heart.y,
                heart.size * heart.scale,
                heart.color,
                heart.opacity,
                heart.rotation
            );
        });
        
        // Desenhar componentes do modo final
        if (mode === "final") {
            this.drawGiantHeart();
            this.drawDissolveParticles();
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// Garantir que o DOM esteja carregado antes de iniciar
document.addEventListener("DOMContentLoaded", init);

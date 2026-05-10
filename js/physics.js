class Physics {
  circleCollision(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const r = a.radius + b.radius;
    return dx * dx + dy * dy <= r * r;
  }

  rectCollision(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  circleRectCollision(circle, rect) {
    const cx = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
    const cy = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
    const dx = circle.x - cx;
    const dy = circle.y - cy;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  }

  pointInRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
  }

  resolveCollision(entity, obstacles) {
    const circle = entity.getCollider();
    for (const obstacle of obstacles) {
      if (!obstacle.alive || obstacle.walkable) continue;
      const rect = obstacle.getRect();
      if (!this.circleRectCollision(circle, rect)) continue;

      const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
      let dx = entity.x - closestX;
      let dy = entity.y - closestY;
      let len = Math.hypot(dx, dy);

      if (len === 0) {
        const left = Math.abs(entity.x - rect.x);
        const right = Math.abs(rect.x + rect.w - entity.x);
        const top = Math.abs(entity.y - rect.y);
        const bottom = Math.abs(rect.y + rect.h - entity.y);
        const min = Math.min(left, right, top, bottom);
        if (min === left) dx = -1;
        else if (min === right) dx = 1;
        else if (min === top) dy = -1;
        else dy = 1;
        len = 1;
      }

      const overlap = entity.radius - len + 0.5;
      if (overlap > 0) {
        entity.x += (dx / len) * overlap;
        entity.y += (dy / len) * overlap;
        circle.x = entity.x;
        circle.y = entity.y;
      }
    }
  }

  bulletHits(bullets, obstacles, tanks) {
    const hits = [];
    for (const bullet of bullets) {
      if (!bullet.alive) continue;

      for (const obstacle of obstacles) {
        if (!obstacle.alive || obstacle.penetrable) continue;
        if (this.circleRectCollision(bullet.getCollider(), obstacle.getRect())) {
          hits.push({ bullet, target: obstacle });
          break;
        }
      }
      if (!bullet.alive) continue;

      for (const tank of tanks) {
        if (!tank.alive || tank === bullet.owner) continue;
        if (this.circleCollision(bullet.getCollider(), tank.getCollider())) {
          hits.push({ bullet, target: tank });
          break;
        }
      }
    }
    return hits;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Physics;
}

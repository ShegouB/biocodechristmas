// 3D view: donor red cells with their antigens, meeting the patient's antibodies.
const Lab = (() => {
  const host = document.getElementById("view");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
  camera.position.z = 11;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223055, .9));
  const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(3, 5, 6); scene.add(sun);
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: .4 });
  const profile = [[0,.12],[.35,.16],[.7,.34],[.92,.22],[1,0],[.92,-.22],[.7,-.34],[.35,-.16],[0,-.12]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const cellGeo = new THREE.LatheGeometry(profile, 40), cellMat = mat(0xc3213a);
  const SHAPE = {
    A: [new THREE.SphereGeometry(.11, 12, 12), mat(0xffd166)],
    B: [new THREE.BoxGeometry(.18, .18, .18), mat(0x4cc9f0)],
    RhD: [new THREE.ConeGeometry(.1, .24, 10), mat(0xb59cff)],
  };
  const HOME = [[-3,1.6,0],[0,2.1,-1],[3,1.4,0],[-2,-1.3,-1],[1,-.6,1],[3,-1.8,-1]];
  let cells = [], free = [], clumping = false;

  function antibody(type) {
    const g = new THREE.Group(), m = SHAPE[type][1], bar = new THREE.CylinderGeometry(.035, .035, .28, 8);
    [[0,-.12,0],[-.1,.1,.7],[.1,.1,-.7]].forEach(([x, y, r]) => {
      const part = new THREE.Mesh(bar, m); part.position.set(x, y, 0); part.rotation.z = r; g.add(part);
    });
    return g;
  }
  function show(antigenList, antibodyList) {
    [...cells, ...free].forEach(o => scene.remove(o));
    clumping = false;
    cells = HOME.map((home, i) => {
      const cell = new THREE.Group();
      cell.add(new THREE.Mesh(cellGeo, cellMat));
      antigenList.forEach((name, k) => {
        for (let n = 0; n < 5; n++) {
          const a = n * 1.256 + k * .42, mark = new THREE.Mesh(...SHAPE[name]);
          mark.position.set(Math.cos(a) * .72, .42, Math.sin(a) * .72);
          cell.add(mark);
        }
      });
      cell.position.set(...home);
      cell.rotation.set(1, i, 0);
      scene.add(cell);
      return cell;
    });
    free = [];
    antibodyList.forEach(type => {
      for (let i = 0; i < 9; i++) {
        const ab = antibody(type), n = free.length;
        ab.userData = { home: new THREE.Vector3(Math.sin(n * 2.4) * 4.5, Math.cos(n * 1.7) * 3, Math.sin(n)), type, cell: n % 6 };
        ab.position.copy(ab.userData.home);
        scene.add(ab); free.push(ab);
      }
    });
  }
  function react(clash) { clumping = clash; }
  function draw(time) {
    const t = time / 1000, w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.cssText = "width:100%;height:100%";
    camera.aspect = w / h; camera.position.z = Math.max(9, 11 / camera.aspect); camera.updateProjectionMatrix();
    cells.forEach((c, i) => {
      const [x, y, z] = HOME[i];
      const goal = clumping.length
        ? new THREE.Vector3(Math.cos(i) * .9, Math.sin(i * 1.05) * .8, i % 2 * .5)
        : new THREE.Vector3(x + Math.sin(t * .6 + i) * .4, y + Math.cos(t * .8 + i) * .25, z);
      c.position.lerp(goal, .03);
      if (!clumping.length) c.rotation.y += .004;
    });
    free.forEach(ab => {
      const u = ab.userData, hit = clumping.length && clumping.includes(u.type);
      const goal = hit ? cells[u.cell].position.clone().add(new THREE.Vector3(Math.sin(u.home.x), Math.cos(u.home.y), 1)) : u.home;
      ab.position.lerp(goal, .04);
      ab.rotation.z += .006;
    });
    renderer.render(scene, camera);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return { show, react };
})();

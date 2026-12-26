# 04. The Light We Share: Transfusion Lab

Pick a patient, predict a safe donor bag, watch the reaction and read the reason.

## Structure

- `index.html`: layout
- `css/style.css`: design and responsive rules
- `js/compatibility.js`: ABO and RhD rules, no interface code
- `js/scene.js`: 3D cells, antigens and antibodies
- `js/app.js`: the four steps and the score card
- `tests/`: all 64 donor and patient pairs

## Run and test

Open `index.html` (internet is needed for Three.js). Run tests with `node --test tests/compatibility.test.js`.

## Model limits

Red cells only, ABO and RhD only, not to scale. It does not replace laboratory testing or medical advice.

// object_field_literal in f64 mode: a literal's place gives it the same type in both modes.

interface Grade {
  contrast: f64;
  level: u8;
  size: i64;
}

interface Curve {
  points: f64[];
  grade: Grade;
}

class Look {
  grade: Grade = { contrast: 1, level: 255, size: 5000000000 };
}

const show = (g: Grade): string => `${g.contrast} ${g.level} ${g.size}`;

const build = (warm: boolean): Grade => ({ contrast: warm ? 1.5 : -(2), level: 7, size: -1 });

export const main = (): i32 => {
  console.log(show({ contrast: 1.18, level: 0, size: 3 }));
  console.log(show(new Look().grade));
  console.log(show(build(true)));
  console.log(show(build(false)));
  const flat: Curve = { points: [], grade: { contrast: 0.25, level: 1, size: 2 } };
  const bent: Curve = { points: [0.5, 1], grade: flat.grade };
  flat.points.push(4.5);
  console.log(`${flat.points[0]} ${bent.points[0]} ${bent.points[1]} ${bent.grade.contrast}`);
  return 0;
};

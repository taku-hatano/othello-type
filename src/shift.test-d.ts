import { expectTypeOf, test } from "vitest";
import type { MakeBoard } from "./board";
import type { ShiftToDirection } from "./shift";

// oxfmt-ignore
type EmptyBoard = [
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
	0, 0, 0, 0, 0, 0, 0, 0,
];

test("東西南北の各方向へ1マス移動する", () => {
  expectTypeOf<ShiftToDirection<"E", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<28>>();
  expectTypeOf<ShiftToDirection<"W", MakeBoard<28>>>().toEqualTypeOf<MakeBoard<27>>();
  expectTypeOf<ShiftToDirection<"N", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<19>>();
  expectTypeOf<ShiftToDirection<"S", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<35>>();
});

test("斜め4方向へ1マス移動する", () => {
  expectTypeOf<ShiftToDirection<"NE", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<20>>();
  expectTypeOf<ShiftToDirection<"NW", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<18>>();
  expectTypeOf<ShiftToDirection<"SE", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<36>>();
  expectTypeOf<ShiftToDirection<"SW", MakeBoard<27>>>().toEqualTypeOf<MakeBoard<34>>();
});

test("右端から東方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"E", MakeBoard<31>>>().toEqualTypeOf<EmptyBoard>();
});

test("左端から西方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"W", MakeBoard<24>>>().toEqualTypeOf<EmptyBoard>();
});

test("上端から北方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"N", MakeBoard<3>>>().toEqualTypeOf<EmptyBoard>();
});

test("下端から南方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"S", MakeBoard<59>>>().toEqualTypeOf<EmptyBoard>();
});

test("右端から北東方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"NE", MakeBoard<31>>>().toEqualTypeOf<EmptyBoard>();
});

test("上端から北東方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"NE", MakeBoard<4>>>().toEqualTypeOf<EmptyBoard>();
});

test("左端から北西方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"NW", MakeBoard<24>>>().toEqualTypeOf<EmptyBoard>();
});

test("上端から北西方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"NW", MakeBoard<3>>>().toEqualTypeOf<EmptyBoard>();
});

test("右端から南東方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"SE", MakeBoard<31>>>().toEqualTypeOf<EmptyBoard>();
});

test("下端から南東方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"SE", MakeBoard<60>>>().toEqualTypeOf<EmptyBoard>();
});

test("左端から南西方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"SW", MakeBoard<24>>>().toEqualTypeOf<EmptyBoard>();
});

test("下端から南西方向に移動すると盤外に出る駒は消える", () => {
  expectTypeOf<ShiftToDirection<"SW", MakeBoard<59>>>().toEqualTypeOf<EmptyBoard>();
});

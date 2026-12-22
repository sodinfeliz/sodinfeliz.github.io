// Vehicles that the tracker followed, over 11 frames of the video. Sizes are in em from the middle of the cover,
// and `row` is the top of the vehicle's picture in public/work/tracking-cars.webp.
type Pair = [number, number]
type Car = { id: number; from: Pair; by: Pair; box: Pair; picture: Pair; row: number }

// The one that is numbered from the start comes last, on top.
export const cars: Car[] = [
  {
    id: 8,
    from: [7.32, -11.63],
    by: [-6.54, 0.04],
    box: [4.72, 2.74],
    picture: [7.71, 4.48],
    row: 0,
  },
  {
    id: 9,
    from: [20.81, -8.41],
    by: [-7.55, 0.03],
    box: [4.88, 2.73],
    picture: [7.81, 4.48],
    row: 4.48,
  },
  {
    id: 11,
    from: [0.2, 10.31],
    by: [5.89, 0.02],
    box: [4.32, 2.51],
    picture: [7.29, 4.27],
    row: 8.96,
  },
  {
    id: 12,
    from: [-10.22, 7.31],
    by: [6.17, -0.07],
    box: [4.56, 2.65],
    picture: [7.5, 4.38],
    row: 13.23,
  },
  {
    id: 20,
    from: [-15.27, 4.13],
    by: [8.21, -0.07],
    box: [4.66, 2.6],
    picture: [7.6, 4.38],
    row: 17.6,
  },
  {
    id: 32,
    from: [1.31, 1.57],
    by: [7.99, -0.02],
    box: [4.14, 2.5],
    picture: [7.08, 4.27],
    row: 21.98,
  },
  {
    id: 34,
    from: [19.47, -5.2],
    by: [-8.33, -0.02],
    box: [4.92, 2.55],
    picture: [7.92, 4.27],
    row: 26.25,
  },
  {
    id: 13,
    from: [0.45, -5.2],
    by: [-8.29, 0.06],
    box: [4.6, 2.69],
    picture: [7.6, 4.38],
    row: 30.52,
  },
]

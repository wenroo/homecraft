// 尺寸来自用户上传的产品资料，坐标沿 P-01 的毫米基准。
const gree = { width: 995, height: 318, depth: 208, bottom: 2300 };
const sideClearance = 305;
export const airConditioners = {
  living: {
    name: '客厅大金悬角机', width: 464, height: 1225, depth: 358, bottom: 950,
    x: 7066 - 315, z: 9614 - 315, angle: -Math.PI * 0.75,
    view: { position: [5.36, 1.57, 8.12], target: [6.73, 1.51, 9.3], fov: 54 },
  },
  primary: {
    ...gree, name: '主卧格力挂机', x: 3301, z: 10104 - sideClearance - gree.width / 2, angle: -Math.PI / 2,
    view: { position: [1.17, 1.65, 8.45], target: [3.12, 2.24, 9.3], fov: 52 },
  },
  secondary: {
    ...gree, name: '次卧格力挂机', x: 3959, z: 882 + sideClearance + gree.width / 2, angle: -Math.PI / 2,
    view: { position: [1.65, 1.66, 2.43], target: [3.82, 2.19, 1.69], fov: 51 },
  },
};

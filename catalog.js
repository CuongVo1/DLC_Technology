const msi='https://www.msi.com/'
const picture=key=>'https://storage-asset.msi.com/global/picture/product/product_'+key+'.webp'
// Manufacturer gallery: https://www.msi.com/Graphics-Card/GeForce-RTX-5090-32G-SUPRIM-SOC/Gallery
const gpuPhoto=picture('173621671840721667e302e7918a6962c8566d603c')
const amd='https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-'
function product(category,brand,model,name,image,url,specs,description){
 return {category,brand,model,name,image,url,specs,description,price:null,availability:null}
}
// Manufacturer-linked sample catalog. Prices and availability remain unknown until DLC supplies verified data.
const items=[
 product('Bộ xử lý (CPU)','AMD','100-100001015BOX','Ryzen™ 5 7600','https://www.amd.com/content/dam/amd/en/images/logos/products/2632442-ryzen-teaser.jpg',amd+'5-7600.html','6 nhân · 12 luồng · AMD Radeon™ Graphics','Đồ họa tích hợp cho phép xuất hình qua bo mạch chủ tương thích khi chưa lắp card rời. Ảnh đại diện dòng Ryzen.'),
 product('Card đồ họa (GPU / VGA)','MSI','GeForce RTX 5090 32G SUPRIM SOC','GeForce RTX™ 5090 32G SUPRIM SOC',gpuPhoto,msi+'Graphics-Card/GeForce-RTX-5090-32G-SUPRIM-SOC/Specification','32 GB GDDR7 · PCIe 5.0 x16','Kích thước 359 × 150 × 76 mm. MSI khuyến nghị bộ nguồn 1.000 W.'),
 product('Bo mạch chủ','MSI','MAG B650 TOMAHAWK WIFI','MAG B650 TOMAHAWK WIFI',picture('166478620721bbeb5fac5e7800fc1614cf6e023720'),msi+'Motherboard/MAG-B650-TOMAHAWK-WIFI/Specification','AM5 · DDR5 · Wi-Fi','Bo mạch chủ cho cấu hình cần kết nối mạng không dây. Đối chiếu danh sách CPU hỗ trợ trước khi lắp.'),
 product('Bộ nhớ (RAM)','Kingston','KF560C36BBE2K2-32','FURY Beast Black EXPO','https://media.kingston.com/kingston/product/FURY_Beast_Black_DDR5_1-tn.png','https://www.kingston.com/en/memory/search?partid=KF560C36BBE2K2-32','32 GB (2 × 16 GB) DDR5 · 6000 MT/s CL36','Bộ hai thanh cho máy chạy nhiều ứng dụng. Đối chiếu mã bộ nhớ với danh sách tương thích của bo mạch chủ.'),
 product('Ổ cứng (SSD / HDD)','MSI','SPATIUM M480 PRO 1TB','SPATIUM M480 PRO PCIe 4.0 NVMe M.2',picture('1683765446803edb0991374789aa82cc332654379c'),msi+'Storage/SPATIUM-M480-PRO-PCIe-4.0-NVMe-M.2/Specification','1 TB · NVMe PCIe 4.0','Ổ SSD cho hệ điều hành và ứng dụng. Kiểm tra khe M.2 hỗ trợ NVMe trên bo mạch chủ.'),
 product('Bộ nguồn (PSU)','MSI','MAG A850GL PCIE5','MAG A850GL PCIE5',picture('17296927006602f4c3b6d358736fc5d1b1d42f4d30'),msi+'Power-Supply/MAG-A850GL-PCIE5/Specification','850 W · PCIe 5.0','Chọn bộ nguồn theo khuyến nghị của hãng card đồ họa và nhu cầu của toàn hệ thống.'),
 product('Vỏ máy','MSI','MAG FORGE 100R','MAG FORGE 100R',picture('0_20191112115827_5dca2de3dc215'),msi+'PC-Case/MAG-FORGE-100R/Specification','GPU tối đa 330 mm · Két nước tối đa 240 mm','Vỏ máy cho PC tự lắp. Đo chiều dài card và chiều cao tản nhiệt trước khi chọn.'),
 product('Tản nhiệt','MSI','MAG CORELIQUID E360','MAG CORELIQUID E360',picture('1728877407d19f561dc151c3461e3e6648bfca8aca'),msi+'Liquid-Cooling/MAG-CORELIQUID-E360/Specification','Két nước 360 mm','Có thể điều chỉnh hướng logo khi lắp. Kiểm tra vị trí đặt két nước trên vỏ máy.')
]
// The cart and quote use the same catalog entries as the parts list.
items.push(
 product('Bộ xử lý (CPU)','AMD','Ryzen 9 7950X','Ryzen™ 9 7950X',items[0].image,amd+'9-7950x.html','16 nhân · 32 luồng · AMD Radeon™ Graphics','Ảnh đại diện dòng Ryzen. Kiểm tra khả năng hỗ trợ của bo mạch chủ và tản nhiệt trước khi lắp.'),
 product('Card đồ họa (GPU / VGA)','MSI','GeForce RTX 5070 12G VENTUS 2X OC','GeForce RTX™ 5070 12G VENTUS 2X OC',picture('173761452833d396c93379ad1ffbfe5367935dd6c2'),msi+'Graphics-Card/GeForce-RTX-5070-12G-VENTUS-2X-OC/Specification','12 GB GDDR7','Kích thước 236 × 126 × 50 mm. MSI khuyến nghị bộ nguồn 650 W.'),
 product('Card đồ họa (GPU / VGA)','MSI','GeForce RTX 5080 16G SUPRIM SOC','GeForce RTX™ 5080 16G SUPRIM SOC',picture('17362165559ac602008c47047aad78910b525b4e9b'),msi+'Graphics-Card/GeForce-RTX-5080-16G-SUPRIM-SOC/Specification','16 GB GDDR7','Kích thước 359 × 150 × 76 mm. MSI khuyến nghị bộ nguồn 850 W.')
)
items.push(product('Vỏ máy','MSI','MAG PANO 100R PZ','MAG PANO 100R PZ',picture('1719562175b1491078517a79d0d250a67deef1ad0e'),msi+'PC-Case/MAG-PANO-100R-PZ/Specification','GPU tối đa 400 mm · Hỗ trợ két nước 360 mm','Kiểm tra thêm vị trí quạt, khoảng trống đi dây và chiều rộng card.'))
items.push(product('Bộ nguồn (PSU)','MSI','MPG A1000G PCIE5','MPG A1000G PCIE5',picture('1729568760cf0146c914c4e012a6c7db36a4ef892e'),msi+'Power-Supply/MPG-A1000G-PCIE5/Specification','1.000 W · PCIe 5.0','Đối chiếu các đầu cấp điện và công suất yêu cầu của toàn bộ cấu hình.'))

// Manufacturer specifications used by both the fit check and the builder.
const gpuLimits = {
  1: {lengthMm: 359, recommendedWatts: 1000},
  9: {lengthMm: 236, recommendedWatts: 650},
  10: {lengthMm: 359, recommendedWatts: 850}
}
const caseLimits = {
  6: {gpuMm: 330, radiatorMm: 240},
  11: {gpuMm: 400, radiatorMm: 360}
}
const powerRatings = {5: 850, 12: 1000}

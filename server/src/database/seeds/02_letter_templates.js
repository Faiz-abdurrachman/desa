'use strict';

exports.seed = async (knex) => {
    await knex('letter_templates').del();

    await knex('letter_templates').insert([
        {
            code: 'SKD',
            name: 'Surat Keterangan Domisili',
            category: 'Kependudukan',
            body_template: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body { font-family: Arial, sans-serif; font-size: 12pt; margin: 0; padding: 20px; }
  .header { text-align: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
  .header h2 { margin: 0; font-size: 14pt; }
  .content { line-height: 1.8; }
  .signature { margin-top: 40px; text-align: right; }
</style></head>
<body>
  <div class="header">
    <h2>PEMERINTAH DESA {{village.name}}</h2>
    <p>Kecamatan {{village.kecamatan}}, Kabupaten {{village.kabupaten}}, Provinsi {{village.provinsi}}</p>
    <h3>SURAT KETERANGAN DOMISILI</h3>
    <p>Nomor: {{letter.number}}</p>
  </div>
  <div class="content">
    <p>Yang bertanda tangan di bawah ini, Kepala Desa {{village.name}}, menerangkan bahwa:</p>
    <table>
      <tr><td width="200">Nama Lengkap</td><td>: {{citizen.full_name}}</td></tr>
      <tr><td>NIK</td><td>: {{citizen.nik}}</td></tr>
      <tr><td>Tempat/Tgl Lahir</td><td>: {{citizen.birth_place}}, {{citizen.birth_date_formatted}}</td></tr>
      <tr><td>Jenis Kelamin</td><td>: {{citizen.gender}}</td></tr>
      <tr><td>Agama</td><td>: {{citizen.religion}}</td></tr>
      <tr><td>Pekerjaan</td><td>: {{citizen.occupation}}</td></tr>
      <tr><td>Alamat</td><td>: {{citizen.address}}, RT {{citizen.rt}}/RW {{citizen.rw}}</td></tr>
    </table>
    <p>Adalah benar-benar penduduk yang berdomisili di Desa {{village.name}}.</p>
    <p>Surat keterangan ini dibuat untuk keperluan: <strong>{{letter.purpose}}</strong></p>
  </div>
  <div class="signature">
    <p>{{village.name}}, {{letter.date}}</p>
    <p>Kepala Desa {{village.name}}</p>
    <br><br><br>
    <p><strong>{{village.kepala_desa}}</strong></p>
  </div>
</body>
</html>`,
            required_fields: JSON.stringify(['purpose']),
            is_active: true,
        },
        {
            code: 'SKU',
            name: 'Surat Keterangan Usaha',
            category: 'Ekonomi',
            body_template: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body { font-family: Arial, sans-serif; font-size: 12pt; margin: 0; padding: 20px; }
  .header { text-align: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
  .content { line-height: 1.8; }
  .signature { margin-top: 40px; text-align: right; }
</style></head>
<body>
  <div class="header">
    <h2>PEMERINTAH DESA {{village.name}}</h2>
    <h3>SURAT KETERANGAN USAHA</h3>
    <p>Nomor: {{letter.number}}</p>
  </div>
  <div class="content">
    <p>Yang bertanda tangan di bawah ini menerangkan bahwa:</p>
    <table>
      <tr><td width="200">Nama</td><td>: {{citizen.full_name}}</td></tr>
      <tr><td>NIK</td><td>: {{citizen.nik}}</td></tr>
      <tr><td>Alamat</td><td>: {{citizen.address}}</td></tr>
      <tr><td>Jenis Usaha</td><td>: {{extra.jenis_usaha}}</td></tr>
      <tr><td>Nama Usaha</td><td>: {{extra.nama_usaha}}</td></tr>
      <tr><td>Alamat Usaha</td><td>: {{extra.alamat_usaha}}</td></tr>
    </table>
    <p>Adalah benar-benar menjalankan usaha tersebut di wilayah Desa {{village.name}}.</p>
  </div>
  <div class="signature">
    <p>{{village.name}}, {{letter.date}}</p>
    <p>Kepala Desa {{village.name}}</p>
    <br><br><br>
    <p><strong>{{village.kepala_desa}}</strong></p>
  </div>
</body>
</html>`,
            required_fields: JSON.stringify(['purpose', 'extra.jenis_usaha', 'extra.nama_usaha', 'extra.alamat_usaha']),
            is_active: true,
        },
        {
            code: 'SKTM',
            name: 'Surat Keterangan Tidak Mampu',
            category: 'Sosial',
            body_template: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body { font-family: Arial, sans-serif; font-size: 12pt; margin: 0; padding: 20px; }
  .header { text-align: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
  .content { line-height: 1.8; }
  .signature { margin-top: 40px; text-align: right; }
</style></head>
<body>
  <div class="header">
    <h2>PEMERINTAH DESA {{village.name}}</h2>
    <h3>SURAT KETERANGAN TIDAK MAMPU</h3>
    <p>Nomor: {{letter.number}}</p>
  </div>
  <div class="content">
    <p>Yang bertanda tangan di bawah ini menerangkan bahwa:</p>
    <table>
      <tr><td width="200">Nama</td><td>: {{citizen.full_name}}</td></tr>
      <tr><td>NIK</td><td>: {{citizen.nik}}</td></tr>
      <tr><td>Tempat/Tgl Lahir</td><td>: {{citizen.birth_place}}, {{citizen.birth_date_formatted}}</td></tr>
      <tr><td>Pekerjaan</td><td>: {{citizen.occupation}}</td></tr>
      <tr><td>Alamat</td><td>: {{citizen.address}}</td></tr>
    </table>
    <p>Adalah benar-benar warga yang kurang mampu secara ekonomi dan membutuhkan bantuan untuk keperluan: <strong>{{letter.purpose}}</strong></p>
  </div>
  <div class="signature">
    <p>{{village.name}}, {{letter.date}}</p>
    <p>Kepala Desa {{village.name}}</p>
    <br><br><br>
    <p><strong>{{village.kepala_desa}}</strong></p>
  </div>
</body>
</html>`,
            required_fields: JSON.stringify(['purpose']),
            is_active: true,
        },
    ]);

    console.log('✅ Letter templates seeded');
};

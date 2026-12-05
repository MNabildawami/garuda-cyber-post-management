<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException(
                'Demo data can only be seeded in local or testing environments.'
            );
        }

        if (DB::connection()->getDatabaseName() !== 'garuda_posts') {
            throw new RuntimeException(
                'Demo data can only be seeded into the garuda_posts database.'
            );
        }

        $accounts = [
            'andi.pratama@example.test' => [
                'name' => 'Andi Pratama',
            ],
            'siti.rahmawati@example.test' => [
                'name' => 'Siti Rahmawati',
            ],
            'bima.saputra@example.test' => [
                'name' => 'Bima Saputra',
            ],
        ];

        $posts = [
            [
                'author' => 'andi.pratama@example.test',
                'title' => 'Praktik Dasar Mengamankan Akun Digital di Lingkungan Kerja',
                'content' => "Keamanan akun digital perlu dimulai dari kebiasaan sederhana yang dilakukan secara konsisten. Gunakan kata sandi yang berbeda untuk setiap layanan, aktifkan autentikasi multifaktor, dan hindari membagikan kredensial melalui saluran komunikasi yang tidak aman.\n\nTim IT juga perlu melakukan peninjauan akses secara berkala. Ketika seseorang berpindah peran atau tidak lagi menggunakan suatu layanan, hak akses yang sudah tidak diperlukan harus segera diperbarui.",
                'published_at' => '2026-11-23 08:30:00',
            ],
            [
                'author' => 'siti.rahmawati@example.test',
                'title' => 'Membangun Alur Pengembangan Website yang Lebih Terstruktur',
                'content' => "Pengembangan website yang terarah dimulai dari memahami kebutuhan pengguna sebelum menulis kode. Kebutuhan tersebut dapat diterjemahkan menjadi daftar fitur, rancangan antarmuka, struktur data, dan pembagian pekerjaan yang jelas.\n\nSetelah implementasi, setiap fitur perlu diuji berdasarkan skenario penggunaan. Proses review dan dokumentasi perubahan membantu tim menjaga kualitas aplikasi sekaligus mempermudah pemeliharaan pada tahap berikutnya.",
                'published_at' => '2026-11-24 09:15:00',
            ],
            [
                'author' => 'bima.saputra@example.test',
                'title' => 'Checklist Pemeliharaan Server Linux untuk Operasional Harian',
                'content' => "Pemeliharaan server Linux tidak cukup dilakukan ketika terjadi gangguan. Pemeriksaan rutin terhadap penggunaan CPU, memori, kapasitas disk, status layanan, dan log sistem dapat membantu tim menemukan indikasi masalah lebih awal.\n\nPastikan pembaruan keamanan ditinjau secara berkala dan konfigurasi penting memiliki salinan cadangan. Catatan perubahan juga perlu disimpan agar proses troubleshooting dapat dilakukan berdasarkan informasi yang jelas.",
                'published_at' => '2026-11-25 10:00:00',
            ],
            [
                'author' => 'andi.pratama@example.test',
                'title' => 'Mengapa Pembaruan Perangkat Lunak Penting bagi Keamanan Sistem',
                'content' => "Pembaruan perangkat lunak sering kali membawa perbaikan keamanan, stabilitas, dan kompatibilitas. Sistem yang dibiarkan menggunakan versi lama berpotensi memiliki celah yang sudah diketahui dan dapat dimanfaatkan oleh pihak yang tidak berwenang.\n\nSebelum pembaruan diterapkan, tim sebaiknya memeriksa catatan rilis, menyiapkan backup, serta menguji perubahan pada lingkungan yang sesuai. Pendekatan ini membantu mengurangi risiko gangguan terhadap layanan yang sedang digunakan.",
                'published_at' => '2026-11-26 08:45:00',
            ],
            [
                'author' => 'siti.rahmawati@example.test',
                'title' => 'Merancang Dashboard Administrasi yang Mudah Dipahami',
                'content' => "Dashboard administrasi yang baik membantu pengguna menemukan informasi penting tanpa harus membuka banyak halaman. Informasi seperti jumlah data, status aktivitas, dan daftar terbaru sebaiknya disusun berdasarkan prioritas serta kebutuhan pekerjaan.\n\nGunakan label yang konsisten, navigasi yang jelas, dan tampilan responsif untuk berbagai ukuran layar. Pesan kesalahan dan indikator proses juga perlu disajikan dengan bahasa yang mudah dimengerti.",
                'published_at' => '2026-11-27 11:20:00',
            ],
            [
                'author' => 'bima.saputra@example.test',
                'title' => 'Mengenal Monitoring Infrastruktur melalui Log dan Metrik',
                'content' => "Monitoring infrastruktur membantu tim memahami kondisi layanan yang berjalan. Metrik seperti penggunaan CPU, memori, ruang penyimpanan, dan waktu respons dapat memberikan gambaran performa sistem dari waktu ke waktu.\n\nLog melengkapi metrik dengan catatan kejadian yang lebih rinci. Dengan menggabungkan keduanya serta menetapkan batas peringatan yang relevan, tim dapat melakukan investigasi lebih cepat ketika terjadi anomali.",
                'published_at' => '2026-11-28 13:10:00',
            ],
            [
                'author' => 'andi.pratama@example.test',
                'title' => 'Cara Mengenali Email Phishing Sebelum Membuka Tautan',
                'content' => "Email phishing sering memanfaatkan pesan yang mendesak agar penerima segera membuka tautan atau memberikan informasi pribadi. Periksa alamat pengirim, konteks permintaan, penulisan domain, serta lampiran yang tidak diharapkan sebelum melakukan tindakan.\n\nApabila pesan mengatasnamakan organisasi atau layanan tertentu, lakukan verifikasi melalui kanal resmi yang sudah dikenal. Jangan memasukkan kata sandi atau kode autentikasi pada halaman yang asal-usulnya belum dapat dipastikan.",
                'published_at' => '2026-11-29 09:40:00',
            ],
            [
                'author' => 'siti.rahmawati@example.test',
                'title' => 'Validasi Form dan Penanganan Error pada REST API',
                'content' => "Validasi form membantu memastikan data yang dikirim pengguna memiliki format yang sesuai dengan kebutuhan aplikasi. Pemeriksaan pada sisi frontend dapat memberikan umpan balik lebih cepat, tetapi validasi utama tetap harus dilakukan oleh backend.\n\nREST API sebaiknya mengembalikan status HTTP dan struktur pesan kesalahan yang konsisten. Dengan demikian, frontend dapat menampilkan pesan yang sesuai tanpa menebak penyebab kegagalan request.",
                'published_at' => '2026-11-30 14:25:00',
            ],
            [
                'author' => 'bima.saputra@example.test',
                'title' => 'Strategi Backup Database dan Uji Pemulihan Berkala',
                'content' => "Backup database merupakan bagian penting dari rencana pemulihan layanan. Jadwal pencadangan perlu disesuaikan dengan frekuensi perubahan data, kebutuhan operasional, serta target waktu pemulihan yang dapat diterima.\n\nFile backup sebaiknya disimpan pada lokasi terpisah dengan kontrol akses yang memadai. Proses pemulihan juga perlu diuji secara berkala karena backup yang belum pernah diuji belum tentu dapat digunakan ketika insiden terjadi.",
                'published_at' => '2026-12-01 08:50:00',
            ],
            [
                'author' => 'andi.pratama@example.test',
                'title' => 'Mengelola Hak Akses dengan Prinsip Least Privilege',
                'content' => "Prinsip least privilege memberikan setiap pengguna hanya hak akses yang diperlukan untuk menjalankan tugasnya. Pendekatan ini membantu membatasi dampak kesalahan maupun penyalahgunaan akun.\n\nDalam aplikasi, pengaturan hak akses sebaiknya ditegakkan pada backend melalui policy atau mekanisme authorization. Menyembunyikan tombol pada antarmuka dapat meningkatkan pengalaman pengguna, tetapi tidak boleh menjadi satu-satunya perlindungan.",
                'published_at' => '2026-12-02 10:30:00',
            ],
            [
                'author' => 'siti.rahmawati@example.test',
                'title' => 'Optimasi Performa Halaman Web Tanpa Mengurangi Aksesibilitas',
                'content' => "Performa halaman web dapat ditingkatkan melalui optimasi ukuran gambar, pemuatan aset yang efisien, pembatasan JavaScript yang tidak diperlukan, dan strategi caching yang tepat. Pengukuran waktu muat membantu tim menentukan bagian yang paling perlu diperbaiki.\n\nOptimasi tetap perlu memperhatikan aksesibilitas. Struktur heading yang teratur, kontras warna yang cukup, label form yang jelas, dan navigasi keyboard membuat aplikasi lebih mudah digunakan oleh lebih banyak orang.",
                'published_at' => '2026-12-03 14:15:00',
            ],
            [
                'author' => 'bima.saputra@example.test',
                'title' => 'Dokumentasi Teknis yang Mendukung Operasional Tim IT Service',
                'content' => "Dokumentasi teknis yang terstruktur membantu anggota tim memahami cara menjalankan, menguji, dan memelihara sebuah aplikasi. Informasi seperti arsitektur sistem, konfigurasi lingkungan, dependensi, endpoint, serta prosedur deployment sebaiknya mudah ditemukan.\n\nDokumentasi juga perlu diperbarui ketika terdapat perubahan perilaku atau konfigurasi. Catatan troubleshooting dan keputusan teknis yang relevan dapat mengurangi ketergantungan pada satu orang ketika tim menangani pekerjaan operasional.",
                'published_at' => '2026-12-04 15:30:00',
            ],
        ];

        DB::transaction(function () use ($accounts, $posts): void {
            foreach ($accounts as $email => $account) {
                User::query()->firstOrCreate(
                    ['email' => $email],
                    [
                        'name' => $account['name'],
                        'password' => Hash::make('GarudaDemo#2026'),
                    ]
                );
            }

            $users = User::query()
                ->whereIn('email', array_keys($accounts))
                ->get()
                ->keyBy('email');

            if ($users->count() !== 3) {
                throw new RuntimeException(
                    'The three demo accounts could not be resolved.'
                );
            }

            $legacyPosts = Post::query()
                ->where('title', 'like', 'Pagination Test%')
                ->orderBy('id')
                ->get();

            if ($legacyPosts->count() > count($posts)) {
                throw new RuntimeException(
                    'More legacy test posts exist than the demo dataset can replace.'
                );
            }

            foreach ($posts as $index => $data) {
                $user = $users->get($data['author']);

                if (! $user) {
                    throw new RuntimeException(
                        'A demo post references an unknown demo account.'
                    );
                }

                $publishedAt = Carbon::parse($data['published_at']);

                $post = Post::query()
                    ->where('user_id', $user->id)
                    ->where('created_at', $publishedAt)
                    ->first();

                if (! $post) {
                    $post = $legacyPosts->get($index);
                }

                if (! $post) {
                    $post = new Post();
                }

                $post->user()->associate($user);
                $post->title = $data['title'];
                $post->content = $data['content'];
                $post->created_at = $publishedAt;
                $post->updated_at = $publishedAt;
                $post->save();
            }
        });

        $this->command?->info(
            'Demo data ready: 3 demo accounts and 12 sample posts.'
        );
    }
}

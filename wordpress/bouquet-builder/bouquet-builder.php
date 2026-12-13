<?php
/**
 * Plugin Name: Конструктор букетов (Bouquet Builder)
 * Description: Клиент сам собирает букет, сравнивает его с каталогом и примеряет на манекене. Вставка: шорткод [bouquet_builder].
 * Version:     1.0.0
 * Requires PHP: 7.4
 * Text Domain: bouquet-builder
 */

if (!defined('ABSPATH')) {
    exit;
}

define('BB_VERSION', '1.0.0');
define('BB_OPT', 'bouquet_builder_options');

function bb_defaults() {
    return array(
        'shop_name'    => get_bloginfo('name'),
        'lang'         => 'ru',
        'whatsapp'     => '',
        'currency'     => '₸',
        'service_fee'  => '',
        'supabase_url' => '',
        'supabase_key' => '',
        'catalog_url'  => '',
        'ai_endpoint'  => '',
        'notify_email' => get_option('admin_email'),
        'fonts'        => 1,
    );
}

function bb_options() {
    return wp_parse_args((array) get_option(BB_OPT, array()), bb_defaults());
}

/* ---------- Подключение виджета ---------- */
add_action('wp_enqueue_scripts', function () {
    wp_register_script('bouquet-builder', plugins_url('dist/bouquet-builder.js', __FILE__), array(), BB_VERSION, true);
});

add_shortcode('bouquet_builder', function ($atts) {
    $o = bb_options();
    $atts = shortcode_atts(array('lang' => $o['lang'], 'shop' => $o['shop_name']), $atts, 'bouquet_builder');
    wp_enqueue_script('bouquet-builder');

    $cfg = array(
        'shopName'   => $atts['shop'],
        'lang'       => in_array($atts['lang'], array('ru', 'kk'), true) ? $atts['lang'] : 'ru',
        'assetsBase' => plugins_url('dist/', __FILE__),
        'fonts'      => !empty($o['fonts']),
        'currency'   => $o['currency'],
        'storageKey' => 'wp-' . get_current_blog_id(),
    );
    if ($o['service_fee'] !== '') {
        $cfg['serviceFee'] = (int) $o['service_fee'];
    }
    if ($o['whatsapp']) {
        $cfg['whatsapp'] = preg_replace('/\D/', '', $o['whatsapp']);
    }
    if ($o['supabase_url'] && $o['supabase_key']) {
        $cfg['supabase'] = array('url' => esc_url_raw($o['supabase_url']), 'anonKey' => $o['supabase_key']);
    } else {
        // Без Supabase заказы сохраняются в самом WordPress (меню «Заказы букетов»)
        $cfg['orderEndpoint'] = esc_url_raw(rest_url('bouquet-builder/v1/order'));
        if ($o['catalog_url']) {
            $cfg['catalogUrl'] = esc_url_raw($o['catalog_url']);
        }
    }
    if ($o['ai_endpoint']) {
        $cfg['ai'] = array('endpoint' => esc_url_raw($o['ai_endpoint']));
    }
    return '<div class="bouquet-builder-wrap" data-bouquet-builder data-config="' . esc_attr(wp_json_encode($cfg)) . '"></div>';
});

/* ---------- Заказы в WordPress ---------- */
add_action('init', function () {
    register_post_type('bb_order', array(
        'labels'          => array('name' => 'Заказы букетов', 'singular_name' => 'Заказ букета', 'menu_name' => 'Заказы букетов'),
        'public'          => false,
        'show_ui'         => true,
        'show_in_menu'    => true,
        'menu_icon'       => 'dashicons-carrot',
        'supports'        => array('title', 'editor'),
        'capability_type' => 'post',
        'capabilities'    => array('create_posts' => 'do_not_allow'),
        'map_meta_cap'    => true,
    ));
});

add_action('rest_api_init', function () {
    register_rest_route('bouquet-builder/v1', '/order', array(
        'methods'             => 'POST',
        'permission_callback' => '__return_true',
        'callback'            => 'bb_rest_order',
    ));
});

function bb_rest_order(WP_REST_Request $req) {
    // не больше 10 заказов в час с одного IP
    $ip  = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';
    $rlk = 'bb_rl_' . md5($ip);
    $cnt = (int) get_transient($rlk);
    if ($cnt >= 10) {
        return new WP_Error('too_many', 'Слишком много заказов, попробуйте позже', array('status' => 429));
    }
    set_transient($rlk, $cnt + 1, HOUR_IN_SECONDS);

    $d = $req->get_json_params();
    $c = isset($d['customer']) && is_array($d['customer']) ? $d['customer'] : array();
    $name  = sanitize_text_field(isset($c['name']) ? $c['name'] : '');
    $phone = sanitize_text_field(isset($c['phone']) ? $c['phone'] : '');
    if ($name === '' || strlen(preg_replace('/\D/', '', $phone)) < 10) {
        return new WP_Error('bad_request', 'Укажите имя и телефон', array('status' => 400));
    }

    $items = array_slice(isset($d['items']) && is_array($d['items']) ? $d['items'] : array(), 0, 50);
    $lines = array();
    foreach ($items as $it) {
        $lines[] = '— ' . sanitize_text_field((isset($it['name']) ? $it['name'] : '') . ', ' . (isset($it['colorName']) ? $it['colorName'] : ''))
            . ' × ' . intval(isset($it['qty']) ? $it['qty'] : 0);
    }
    $f = function ($k) use ($c) {
        return sanitize_textarea_field(isset($c[$k]) ? $c[$k] : '');
    };
    $wrap = array();
    if (!empty($d['paper']['name'])) $wrap[] = sanitize_text_field($d['paper']['name']);
    if (!empty($d['film']['name']))  $wrap[] = sanitize_text_field($d['film']['name']);

    $text = implode("\n", array_filter(array(
        'Заказ: ' . sanitize_text_field(isset($d['id']) ? $d['id'] : ''),
        !empty($d['catalogBouquetName']) ? 'Букет из каталога: ' . sanitize_text_field($d['catalogBouquetName']) : '',
        implode("\n", $lines),
        $wrap ? 'Упаковка: ' . implode(', ', $wrap) : '',
        !empty($d['dims']) ? 'Размер: ≈ ' . intval($d['dims']['width']) . ' × ' . intval($d['dims']['height']) . ' см' : '',
        'Сумма (по данным клиента, проверьте): ' . intval(isset($d['total']) ? $d['total'] : 0) . ' ' . sanitize_text_field(isset($d['currency']) ? $d['currency'] : ''),
        '',
        'Имя: ' . $name,
        'Телефон: ' . $phone,
        ($f('delivery') === 'pickup') ? 'Самовывоз' : 'Адрес: ' . $f('address'),
        $f('date') ? 'Дата и время: ' . $f('date') : '',
        $f('card') ? 'Открытка: ' . $f('card') : '',
        $f('comment') ? 'Комментарий: ' . $f('comment') : '',
    ), 'strlen'));

    $post_id = wp_insert_post(array(
        'post_type'    => 'bb_order',
        'post_status'  => 'private',
        'post_title'   => sprintf('%s — %s, %s', sanitize_text_field(isset($d['id']) ? $d['id'] : ''), $name, $phone),
        'post_content' => $text,
    ), true);
    if (is_wp_error($post_id)) {
        return new WP_Error('save_failed', 'Не удалось сохранить заказ', array('status' => 500));
    }
    update_post_meta($post_id, 'bb_order_json', wp_slash(wp_json_encode($d)));

    $o = bb_options();
    if (!empty($o['notify_email'])) {
        wp_mail($o['notify_email'], 'Новый заказ букета: ' . $name, $text);
    }
    return array('ok' => true, 'id' => $post_id);
}

/* ---------- Настройки: Настройки → Конструктор букетов ---------- */
add_action('admin_menu', function () {
    add_options_page('Конструктор букетов', 'Конструктор букетов', 'manage_options', 'bouquet-builder', 'bb_settings_page');
});

add_action('admin_init', function () {
    register_setting('bouquet_builder', BB_OPT, array('sanitize_callback' => 'bb_sanitize'));
});

function bb_sanitize($in) {
    $out = bb_defaults();
    foreach (array('shop_name', 'lang', 'whatsapp', 'currency', 'service_fee', 'supabase_key') as $k) {
        $out[$k] = isset($in[$k]) ? sanitize_text_field($in[$k]) : '';
    }
    foreach (array('supabase_url', 'catalog_url', 'ai_endpoint') as $k) {
        $out[$k] = isset($in[$k]) ? esc_url_raw($in[$k]) : '';
    }
    $out['notify_email'] = isset($in['notify_email']) ? sanitize_email($in['notify_email']) : '';
    $out['fonts'] = empty($in['fonts']) ? 0 : 1;
    return $out;
}

function bb_settings_page() {
    if (!current_user_can('manage_options')) {
        return;
    }
    $o = bb_options();
    $row = function ($key, $label, $help = '', $type = 'text') use ($o) {
        printf(
            '<tr><th scope="row"><label for="bb_%1$s">%2$s</label></th><td><input type="%5$s" class="regular-text" id="bb_%1$s" name="%3$s[%1$s]" value="%4$s">%6$s</td></tr>',
            esc_attr($key), esc_html($label), esc_attr(BB_OPT), esc_attr($o[$key]), esc_attr($type),
            $help ? '<p class="description">' . wp_kses_post($help) . '</p>' : ''
        );
    };
    ?>
    <div class="wrap">
        <h1>Конструктор букетов</h1>
        <p>Вставьте шорткод <code>[bouquet_builder]</code> на любую страницу. Язык можно задать так: <code>[bouquet_builder lang="kk"]</code>.</p>
        <form method="post" action="options.php">
            <?php settings_fields('bouquet_builder'); ?>
            <table class="form-table" role="presentation">
                <?php
                $row('shop_name', 'Название магазина');
                $row('lang', 'Язык по умолчанию', 'ru или kk');
                $row('whatsapp', 'WhatsApp магазина', 'Номер в формате 77001234567 — клиент сможет отправить заказ в WhatsApp');
                $row('notify_email', 'Почта для заказов', 'Сюда придёт письмо о каждом новом заказе', 'email');
                $row('currency', 'Валюта');
                $row('service_fee', 'Работа флориста', 'Добавляется к цене каждого собранного букета. Пусто — как в каталоге');
                $row('supabase_url', 'Supabase URL', 'Необязательно. Если указать, каталог и заказы будут в Supabase', 'url');
                $row('supabase_key', 'Supabase anon key', 'Публичный ключ (anon). Не вставляйте service_role!');
                $row('catalog_url', 'Свой каталог (JSON)', 'Необязательно. Ссылка на файл catalog.json с вашими цветами и ценами (если без Supabase)', 'url');
                $row('ai_endpoint', 'Генерация фото (адрес функции)', 'Необязательно. Адрес Supabase Edge Function generate-bouquet', 'url');
                ?>
                <tr><th scope="row">Шрифты</th><td><label><input type="checkbox" name="<?php echo esc_attr(BB_OPT); ?>[fonts]" value="1" <?php checked($o['fonts'], 1); ?>> Загружать шрифты Lora и Onest (Google Fonts)</label></td></tr>
            </table>
            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}

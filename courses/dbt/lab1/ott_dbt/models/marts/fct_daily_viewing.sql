select
    p.play_date,
    t.title_name,
    t.genre,
    count(*)                              as plays,
    count(distinct p.user_id)             as viewers,
    round(sum(p.watch_seconds) / 3600.0, 2) as watch_hours
from {{ ref('stg_plays') }}  p
join {{ ref('stg_titles') }} t using (title_id)
group by 1, 2, 3

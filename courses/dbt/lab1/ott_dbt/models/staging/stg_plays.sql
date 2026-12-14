select
    play_id,
    user_id,
    title_id,
    lower(device)                    as device,
    cast(started_at as timestamp)    as started_at,
    cast(started_at as date)         as play_date,
    watch_seconds
from {{ ref('raw_plays') }}
where watch_seconds >= 60   -- under a minute is a sample, not a view

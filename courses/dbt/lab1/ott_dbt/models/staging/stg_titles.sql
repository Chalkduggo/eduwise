select title_id, title_name, genre, runtime_min
from {{ ref('raw_titles') }}

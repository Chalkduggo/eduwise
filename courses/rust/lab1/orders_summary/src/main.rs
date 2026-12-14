// Lab 1: follow one Vec<Order> through ownership, borrowing and drop.
// Run:  cargo run --release -- gen 2000000   (writes orders.csv)
//       cargo run --release                  (summarises it)
use std::collections::HashMap;
use std::fs::File;
use std::io::{BufRead, BufReader, BufWriter, Write};
use std::mem::size_of;
use std::time::Instant;

#[derive(Debug, Clone)]
struct Order {
    id: u64,
    country: String,
    amount_cents: i64,
}

fn generate(rows: u64) -> std::io::Result<()> {
    let countries = ["IN", "GB", "US", "DE", "SG"];
    let mut w = BufWriter::new(File::create("orders.csv")?);
    writeln!(w, "id,country,amount_cents")?;
    let mut x: u64 = 42;
    for i in 0..rows {
        x = x.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        let id = if i % 1661 == 0 && i > 0 { i - 1 } else { i }; // a few duplicates
        writeln!(w, "{},{},{}", id, countries[(x >> 33) as usize % 5], (x >> 40) % 50_000 + 100)?;
    }
    Ok(())
}

// Owns nothing on the way in, returns an owned Vec: ownership moves to the caller.
fn load_orders(path: &str) -> std::io::Result<Vec<Order>> {
    let reader = BufReader::new(File::open(path)?);
    let mut orders = Vec::new();
    for line in reader.lines().skip(1) {
        let line = line?;
        let mut parts = line.split(',');
        let id = parts.next().unwrap().parse().unwrap();
        let country = parts.next().unwrap().to_string(); // a new heap String per row
        let amount_cents = parts.next().unwrap().parse().unwrap();
        orders.push(Order { id, country, amount_cents });
    }
    Ok(orders)
}

// Shared borrow: read-only, the caller keeps ownership.
fn summarize(orders: &[Order]) -> HashMap<&str, i64> {
    let mut totals = HashMap::new();
    for o in orders {
        *totals.entry(o.country.as_str()).or_insert(0) += o.amount_cents;
    }
    totals
}

// Exclusive borrow: may change the Vec, nobody else may look while it does.
fn dedupe(orders: &mut Vec<Order>) -> usize {
    let before = orders.len();
    orders.sort_by_key(|o| o.id);
    orders.dedup_by_key(|o| o.id);
    before - orders.len()
}

// Takes ownership: when this function ends, the Vec is dropped and its memory freed.
fn archive(orders: Vec<Order>) -> usize {
    orders.len()
}

fn main() -> std::io::Result<()> {
    let args: Vec<String> = std::env::args().collect();
    if args.get(1).map(|s| s.as_str()) == Some("gen") {
        let rows = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(2_000_000);
        generate(rows)?;
        println!("wrote orders.csv with {rows} rows");
        return Ok(());
    }

    println!("size_of::<Order>()      = {} bytes", size_of::<Order>());
    println!("size_of::<Vec<Order>>() = {} bytes (ptr, len, cap)", size_of::<Vec<Order>>());
    println!("size_of::<&[Order]>()   = {} bytes (ptr, len)", size_of::<&[Order]>());

    let t = Instant::now();
    let mut orders = load_orders("orders.csv")?; // the Vec moves into `orders`
    println!("load    {:>9} rows  {:>6.0} ms  (cap {})", orders.len(), t.elapsed().as_secs_f64() * 1e3, orders.capacity());

    let t = Instant::now();
    let removed = dedupe(&mut orders); // &mut borrow ends when dedupe returns
    println!("dedupe  {:>9} dupes {:>6.0} ms", removed, t.elapsed().as_secs_f64() * 1e3);

    let t = Instant::now();
    let mut rows: Vec<(String, i64)> = summarize(&orders) // & borrow
        .into_iter()
        .map(|(c, v)| (c.to_string(), v))
        .collect();
    rows.sort();
    println!("summary {:>9} keys  {:>6.0} ms", rows.len(), t.elapsed().as_secs_f64() * 1e3);
    for (c, v) in &rows {
        println!("  {c}  {:>14.2}", *v as f64 / 100.0);
    }

    let t = Instant::now();
    let copy = orders.clone(); // what "clone to silence the compiler" costs
    println!("clone   {:>9} rows  {:>6.0} ms  (a second full copy)", copy.len(), t.elapsed().as_secs_f64() * 1e3);
    drop(copy);

    let t = Instant::now();
    let n = archive(orders); // ownership moves into archive(); freed when it returns
    println!("archive {:>9} rows  {:>6.0} ms  (includes the drop)", n, t.elapsed().as_secs_f64() * 1e3);
    // println!("{}", orders.len()); // uncomment: error[E0382] borrow of moved value
    Ok(())
}

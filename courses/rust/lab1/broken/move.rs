struct Order { id: u64, country: String }

fn archive(orders: Vec<Order>) -> usize { orders.len() }

fn main() {
    let orders = vec![Order { id: 1, country: "IN".to_string() }];
    let n = archive(orders);          // ownership moves into archive()
    println!("archived {n}, {} left", orders.len()); // used after the move
}

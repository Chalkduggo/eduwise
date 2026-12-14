struct Order { id: u64, country: String }

fn main() {
    let mut orders = vec![Order { id: 1, country: "IN".to_string() }];
    let first = &orders[0];           // shared borrow of an element
    orders.push(Order { id: 2, country: "GB".to_string() }); // push may reallocate
    println!("first id is {}", first.id); // the borrow is still in use here
}

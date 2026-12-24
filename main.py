from fastapi import FastAPI
from fastapi.responses import FileResponse
from models import Product

app = FastAPI()

@app.get("/greet")
def greet():
    return "Hello I am Learning FastAPI"

products = [
    Product(id=1, name="Phone", desc="A smartphone", price=699.99, quantity=50),
    Product(id=2, name="Laptop", desc="A powerful laptop", price=999.99, quantity=30),
    Product(id=3, name="Pen", desc="A blue ink pen", price=1.99, quantity=100),
    Product(id=4, name="Table", desc="A wooden table", price=199.99, quantity=20),
]

@app.get("/bmw")
def show_img():
    return FileResponse("BMW.png")

@app.get("/products")
def get_all_product():
    return products


@app.get("/product/{id}")
def get_product_by_id(id:int):
    for product in products:
        if product.id == id:
            return product

    return "Ooppps Product Not Found"


@app.post("/product")
def add_product(product:Product):
    products.append(product)
    return product

@app.put("/product")
def update_product(id:int,product: Product):
    for i in range(len(products)):
        if products[i].id == id:
            products[i] = product

            return "Product Added successfully"

    return "No Product Found"

@app.delete("/product/{id}")
def delete_product(id:int):
    for i in range(len(products)):
        if products[i].id == id:
            del products[i]

            return "Product Deleted Successfully"

    return "No Product Found"
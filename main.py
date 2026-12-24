from fastapi import Depends, FastAPI, HTTPException
from models import Product
from databaseconfi import session, engine
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

import database_model

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)

database_model.Base.metadata.create_all(bind=engine)
DBProduct = database_model.Product


def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()


@app.get("/products")
def get_all_product(db: Session = Depends(get_db)):

    db_products = db.query(DBProduct).all()
    return db_products


@app.get("/product/{id}")
def get_product_by_id(id:int, db : Session = Depends(get_db)):
    db_product = db.query(DBProduct).filter(DBProduct.id == id).first()
    if db_product is None:
        raise HTTPException(status_code=404,detail="Product Not Found")
    return db_product
    

        
@app.post("/product")
def add_product(product:Product, db: Session = Depends(get_db)):
    if db.get(DBProduct,product.id):
        raise HTTPException(status_code=400,detail="Id already Exists")
    db.add(DBProduct(**product.model_dump()))
    db.commit()
    return product

@app.put("/product/{id}")
def update_product(id:int, product: Product, db:Session = Depends(get_db)):
    db_product = db.query(DBProduct).filter(DBProduct.id == id).first()
    if db_product is None:
        raise HTTPException(status_code=404,detail="Product Not Found")
    db_product.name = product.name
    db_product.desc = product.desc
    db_product.price = product.price
    db_product.quantity = product.quantity
    db.commit()
    return "Product Updated"

@app.delete("/product/{id}")
def delete_product(id:int, db:Session = Depends(get_db)):
    db_product = db.query(DBProduct).filter(DBProduct.id == id).first()
    if db_product is None:
        raise HTTPException(status_code=404,detail="Product Not Found")
    db.delete(db_product)
    db.commit()
    return "Product Deleted Successfully"

        

    
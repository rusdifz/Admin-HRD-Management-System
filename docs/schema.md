# REQUEST RESPONSE SPEC
Endpoint : POST /api/**

Request Body :
Headers : 
- Authorization : token

Query params : 
- page : number of page, default 1
- size : size per page, default 10
```json
{
    "request" : "value"
}
```

Response Body Success : 
```json
{
    "data" : {
        "response" : "value"
    }
}
```
```json
{
    "data" : {
       "token"  : "unique-token"
    }
}
```
```json
{
    "data" : [
        {
            "response" : "value"
        }
    ],
    "pagging" : {
        "page" : 1,
        "total_page" : 1,
        "total_item" : 10
    }
}
```

Response Body Error : 
```json
{
    "errors" : "Some errors message"
}
```
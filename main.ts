import Employee from ".";

const {MongoClient}=

async function fetchEmployees(){

    const url='mongodb';
    const client=new MongoClient(url);


    try{
        await client.connect();

        const database=client.db('database_name');

        const employes=database.collection('employees');


        // fetch all employes

        const allEmployees=await employes.find({}).limit(100).toArray();


    }

    
}